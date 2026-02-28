const express = require('express');
const chatRouter = express.Router();

const { authenticateToken, authorizeRole } = require('../middlewares/index.js');
const { sendMessage, getMessages, markAsRead, getUnreadCount, getRecipients, uploadMiddleware } = require('../controllers/chatController.js');
const { subscribe, unsubscribe, publish } = require('../utils/chatEvents');

// Send a new message - with file upload support
chatRouter.post('/messages', 
  authenticateToken, 
  authorizeRole('admin', 'membre'),
  uploadMiddleware.array('attachments', 5),
  sendMessage
);

// Get messages for a specific assignation
chatRouter.get('/messages/assignation/:assignationId', authenticateToken, authorizeRole('admin', 'membre'), getMessages);

// Mark a message as read
chatRouter.patch('/messages/:messageId/read', authenticateToken, authorizeRole('admin', 'membre'), markAsRead);

// Get unread message count
chatRouter.get('/unread-count', authenticateToken, authorizeRole('admin', 'membre'), getUnreadCount);

// SSE events subscription
chatRouter.get('/events', authenticateToken, authorizeRole('admin', 'membre'), (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  
  const key = req.user.role === 'membre' ? req.user.memberId.toString() : req.user.id.toString();
  
  // Add error handlers for response object
  res.on('error', (error) => {
    console.error('SSE response error:', error.message);
    unsubscribe(key, res);
  });
  
  res.on('close', () => {
    console.log(`SSE connection closed for user ${key}`);
    unsubscribe(key, res);
  });
  
  // Handle premature closes (page changes)
  req.on('close', () => {
    console.log(`Client request closed for user ${key}`);
    unsubscribe(key, res);
    res.end();
  });
  
  // Subscribe and send initial ping
  subscribe(key, res);
  try {
    res.write('event: ping\n');
    res.write('data: "connected"\n\n');
  } catch (error) {
    console.error('Error sending initial ping:', error.message);
    unsubscribe(key, res);
  }
});

// List available chat recipients
chatRouter.get('/recipients', authenticateToken, authorizeRole('admin', 'membre'), getRecipients);

module.exports = chatRouter;