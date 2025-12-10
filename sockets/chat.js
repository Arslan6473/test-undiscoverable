const { Server } = require("socket.io");
const Chat = require("../models/Conversations/conversations");
const Message = require("../models/Conversations/message");
const Notification = require("../models/notifications/notifications");
const adminSettings = require("../models/admin/admin-settings");

const setupSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Event to switch the admin online status
    socket.on("adminStatus", async ({ email, status }) => {
      console.log("data", { email, status });

      const found = await adminSettings.findOne();

      if (found) {
        await adminSettings.findByIdAndUpdate({ _id: found?._id }, { status });
      } else {
        await adminSettings.create({ status });
      }

      io.emit("adminStatusSwitched", status);
    });

    // Event to start a chat (new chat or existing one)
    socket.on("startChat", async ({ chatId, userId, guestSession }) => {
      console.log(chatId, userId, guestSession);
      let chat;

      if (chatId) {
        // Find chat by chatId
        chat = await Chat.findById(chatId);
      } else if (userId) {
        // Find chat by userId
        chat = await Chat.findOne({ userId, closed: false });
      } else if (guestSession) {
        // Find chat by guestSession
        chat = await Chat.findOne({ guestSession, closed: false });
      }

      if (!chat) {
        // Create new chat if no active chat found
        chat = new Chat({
          userId: userId || null,
          guestSession: guestSession || null,
          messages: [],
        });
        await chat.save();
      }

      // Join the chat room
      socket.join(chat._id.toString());
      socket.emit("chatStarted", chat);
    });

    // Admin side join chat
    socket.on("joinChat", async ({ chatId }) => {
      console.log(`Admin is trying to join chat: ${chatId}`);
      socket.join(chatId.toString());

      const roomId = chatId.toString();
      const clientsInRoom = io.sockets.adapter.rooms.get(roomId);

      if (clientsInRoom) {
        console.log(`Number of clients in room ${roomId}:`, clientsInRoom.size);
        console.log("Clients in room:", Array.from(clientsInRoom));
      } else {
        console.log(`No clients in room ${roomId}`);
      }
    });

    // Event to send a message
    socket.on(
      "sendMessage",
      async ({ chatId, senderModel, senderId, message }) => {
        console.log(chatId, senderModel, senderId, message);
        const chat = await Chat.findById(chatId);

        if (chat && !chat.closed) {
          // Create a new message
          const newMessage = new Message({
            chatId,
            senderModel,
            senderId,
            message,
            readBy: [],
          });

          await newMessage.save();
          chat.messages.push(newMessage._id);

          if (senderModel === "auth" || senderModel === "Guest") {
            chat.adminUnreadCount += 1; // Increase unread count for admins
          } else {
            chat.userUnreadCount += 1; // Increase unread count for users
          }

          await chat.save();

          if (senderModel == "auth" || senderModel === "admin") {
            await newMessage.populate({
              path: "senderId",
              select: "name email image firstName lastName role",
            });
          }

          // Broadcast the new message to all admins and the user/guest in the chat room
          io.to(chat._id.toString()).emit("newMessage", newMessage);
          console.log("Message sent to room:", chat._id.toString());
        }
      }
    );

    // Mark messages as read by Admin
    socket.on("adminReadMessages", async ({ chatId, adminId }) => {
      const chat = await Chat.findById(chatId).populate("messages");

      if (chat) {
        chat.adminUnreadCount = 0; // Reset unread count for admins

        // Mark messages as read by this admin
        await Message.updateMany(
          { chatId, "readBy.readerId": { $ne: adminId } },
          {
            $addToSet: {
              readBy: { readerModel: "admin", readerId: adminId },
            },
          }
        );

        await chat.save();
      }
    });

    // Mark messages as read by User or Guest
    socket.on("userReadMessages", async ({ chatId, userId, guestSession }) => {
      const chat = await Chat.findById(chatId).populate("messages");

      if (chat) {
        chat.userUnreadCount = 0; // Reset unread count for users/guests

        // Mark messages as read by this user or guest
        await Message.updateMany(
          {
            chatId,
            "readBy.readerId": { $ne: userId || guestSession },
          },
          {
            $addToSet: {
              readBy: {
                readerModel: userId ? "auth" : "Guest",
                readerId: userId || guestSession,
              },
            },
          }
        );

        await chat.save();
      }
    });

    // Handle disconnect
    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });

    //handle typing start
    socket.on('userTyping', ({ chatId, userInfo, isTyping }) => {
      socket.to(chatId.toString()).emit('userTypingStatus', {
        chatId,
        userInfo,
        isTyping,
        timestamp: new Date()
      });
    });
    // Handle typing stop
    socket.on('userStoppedTyping', ({ chatId, userInfo }) => {
      socket.to(chatId.toString()).emit('userTypingStatus', {
        chatId,
        userInfo,
        isTyping: false,
        timestamp: new Date()
      });
    });
  });

  return io;
};


module.exports = setupSocket;
