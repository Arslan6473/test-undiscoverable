const mongoose = require('mongoose');
const Chat = require('../../models/Conversations/conversations');
const Message = require('../../models/Conversations/message');
const Notification = require('../../models/notifications/notifications');
const authmodel = require('../../models/auth/auth');

module.exports.checkOrCreateChat = async (req, res) => {
	const {
		userId,
		guestSession,
		guestName,
		guestEmail,
		guestCountry,
		guestPhone,
	} = req.body;

	console.log(guestPhone);

	try {
		let chat;

		const twoDaysAgo = new Date();
		twoDaysAgo.setDate(twoDaysAgo.getDate() - 7);

		// Check if the chat already exists for the user or guest
		if (userId) {
			chat = await Chat.findOne({
				userId,
				updatedAt: { $gte: twoDaysAgo },
			}).populate({
				path: 'messages',
			});
		} else if (guestSession) {
			chat = await Chat.findOne({
				guestSession,
				updatedAt: { $gte: twoDaysAgo },
			}).populate({
				path: 'messages',
			});
		}

		if (!chat) {
			// If no chat exists, create a new one
			chat = new Chat({
				userId: userId || null,
				guestSession: guestSession || null,
				guestName: guestName,
				guestEmail: guestEmail,
				guestCountry: guestCountry,
				guestPhone: guestPhone,
				messages: [],
			});

			// Save the new chat
			await chat.save();

			// Create the first message from the admin
			const adminMessage = new Message({
				chatId: chat._id,
				senderModel: 'admin',
				senderId: new mongoose.Types.ObjectId(
					'668ea67c0fb18d9e58c5d5a0'
				), // Admin ID
				message: 'Hey, how may I help you?',
				readBy: [], // Empty initially, can populate when users read the message
			});

			// Save the admin's initial message
			await adminMessage.save();

			// Push the message into the chat's messages array
			chat.messages.push(adminMessage._id);
			await chat.save();

			const user = await authmodel.findById(userId);

			const notification = await Notification.create({
				title: 'New Chat Initiated',
				description: `You have a new chat from ${guestName ?? user?.name}`,
				type: 'chat',
				read: false,
			});

			await notification.save();

			// Populate the messages along with the senderId in the response
			await chat.populate({
				path: 'messages',
			});
		}

		// Manually handle population of senderId for Guest
		for (const message of chat.messages) {
			if (
				message.senderModel === 'admin' ||
				message.senderModel === 'auth'
			) {
				// Populate the senderId for Admin or Lead
				await message.populate({
					path: 'senderId',
					select: 'name email image firstName lastName',
				});
			} else if (message.senderModel === 'Guest') {
				// For Guest, we won't populate senderId, just return the string (not an object)
				message.senderId = String(message.senderId);
			}
		}

		res.status(200).json({ chat });
	} catch (error) {
		console.log(error);
		res.status(500).json({ message: error });
	}
};

module.exports.getChatById = async (req, res) => {
	const { chatId } = req.params;

	try {
		const chat = await Chat.findById(chatId)
			.populate({
				path: 'messages',
			})
			.populate('userId');

		if (!chat) {
			return res.status(404).json({ message: 'Chat not found' });
		}

		for (const message of chat.messages) {
			if (
				message.senderModel === 'admin' ||
				message.senderModel === 'auth'
			) {
				// Populate the senderId for Admin or Lead
				await message.populate({
					path: 'senderId',
					select: 'name email image firstName lastName',
				});
			} else if (message.senderModel === 'Guest') {
				// For Guest, we won't populate senderId, just return the string (not an object)
				message.senderId = String(message.senderId);
			}
		}

		res.status(200).json({ chat });
	} catch (error) {
		console.log(error);
		res.status(500).json({ message: error });
	}
};

module.exports.markMessagesAsRead = async (req, res) => {
	const { chatId, userId, guestSession } = req.body;

	try {
		const chat = await Chat.findById(chatId);

		if (!chat) {
			return res.status(404).json({ message: 'Chat not found' });
		}

		// Mark all unread messages as read by the user or guest
		await Message.updateMany(
			{ chatId, 'readBy.readerId': { $ne: userId || guestSession } },
			{
				$addToSet: {
					readBy: {
						readerModel: userId ? 'auth' : 'Guest',
						readerId: userId || guestSession,
					},
				},
			}
		);

		if (userId) {
			chat.userUnreadCount = 0; // Reset user unread count
		}

		await chat.save();

		res.status(200).json({ message: 'Messages marked as read' });
	} catch (error) {
		console.log(error);
		res.status(500).json({ message: error });
	}
};

module.exports.markChatAsReadByAdmin = async (req, res) => {
	const { chatId } = req.params;

	try {
		const chat = await Chat.findById(chatId);

		if (!chat) {
			return res.status(404).json({ message: 'Chat not found' });
		}

		chat.adminUnreadCount = 0; // Reset admin unread count
		await chat.save();

		res.status(200).json({ message: 'Chat marked as read by admin' });
	} catch (error) {
		console.log(error);
		res.status(500).json({ message: error });
	}
};

module.exports.getAllChats = async (req, res) => {
	try {
		const chats = await Chat.find()
			.populate('messages')
			.populate('userId');

		res.status(200).json({ chats });
	} catch (error) {
		console.log(error);
		res.status(500).json({ message: error });
	}
};

module.exports.deleteChat = async (req, res) => {
	try {
		const { chatId } = req.params;

		const chat = await Chat.findById(chatId);

		if (!chat) {
			return res.status(404).json({ message: 'Chat not found' });
		}
		await Chat.findByIdAndDelete(chatId);

		// Optionally, you can also delete all messages associated with the chat
		await Message.deleteMany({ chatId });

		res.status(200).json({ message: 'Chat deleted successfully' });
	} catch (error) {
		console.log(error);
		res.status(500).json({ message: error });
	}
};
