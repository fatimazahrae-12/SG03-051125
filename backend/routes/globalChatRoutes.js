const express = require('express');
const router = express.Router();
const globalChatController = require('../controllers/globalChatController');
const { authenticateToken } = require('../middlewares/authenticateToken');

// Apply authentication middleware to all routes
router.use(authenticateToken);

// Send a global chat message
router.post('/messages', 
  globalChatController.uploadMiddleware.array('attachments', 5),
  globalChatController.sendGlobalMessage
);

// Get messages for a specific conversation
router.get('/messages/conversation/:otherUserId/:otherUserType', globalChatController.getConversationMessages);

// Get list of available users for chatting
router.get('/users', globalChatController.getAvailableUsers);

// Get unread message count for current user
router.get('/unread-count', globalChatController.getUnreadCount);

// Mark messages as read in a conversation
router.patch('/messages/conversation/:conversationId/read', globalChatController.markMessagesAsRead);

// Get recent conversations
router.get('/conversations/recent', globalChatController.getRecentConversations);

// Edit message
router.put('/messages/:messageId', globalChatController.editGlobalMessage);

// Delete message for me
router.delete('/messages/:messageId/delete-for-me', globalChatController.deleteGlobalMessageForMe);

// Delete message for everyone
router.delete('/messages/:messageId/delete-for-all', globalChatController.deleteGlobalMessageForAll);

module.exports = router;