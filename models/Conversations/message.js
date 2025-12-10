const mongoose = require('mongoose');

const messageSchema = mongoose.Schema(
	{
		chatId: {
			type: mongoose.Schema.Types.ObjectId,
			required: true,
			ref: 'Chat',
		},
		senderModel: {
			type: String,
			required: true,
			enum: ['admin', 'auth', 'Guest'],
		},
		senderId: {
			type: mongoose.Schema.Types.Mixed,
			required: true,
			refPath: 'senderModel',
		},
		message: {
			type: String,
			required: true,
		},
		readBy: [
			{
				readerModel: {
					type: String,
					required: true,
					enum: ['admin', 'auth', 'Guest'],
				},
				readerId: {
					type: mongoose.Schema.Types.ObjectId,
					required: true,
					refPath: 'readBy.readerModel', // Dynamic reference for Admin or Lead
				},
				readAt: {
					type: Date, // Optional: If you want to log when the message was read
				},
			},
		],
	},
	{
		timestamps: true,
	}
);

const Message = mongoose.model('Message', messageSchema);

module.exports = Message;
