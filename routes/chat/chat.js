const express = require('express');
const {
	checkOrCreateChat,
	getAllChats,
	getChatById,
	markMessagesAsRead,
	markChatAsReadByAdmin,
	deleteChat,
} = require('../../controllers/conversations/conversations');

const router = express.Router();

router.post('/chat/check-or-create-chat', checkOrCreateChat);

router.get('/chat/all', getAllChats);

router.get('/chat/:chatId', getChatById);

router.put('/chat/mark-messages-as-read', markMessagesAsRead);

router.put('/chat/mark-chat-as-read/:chatId', markChatAsReadByAdmin);

router.delete('/chat/:chatId', deleteChat);

module.exports = router;
