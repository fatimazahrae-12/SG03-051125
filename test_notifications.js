// Test script to verify notification system
const io = require('socket.io-client');

console.log('🚀 Testing notification system...');

// Connect as a test user
const socket = io('http://localhost:5000');

socket.on('connect', () => {
  console.log('✅ Connected to Socket.IO server');
  
  // Join a test room
  const testUserId = 'test-user-123';
  socket.emit('join', testUserId);
  console.log(`✅ Joined room: ${testUserId}`);
  
  // Listen for notifications
  socket.on('newGlobalMessage', (data) => {
    console.log('🔔 Received notification:', data);
  });
  
  // Simulate sending a test message after 2 seconds
  setTimeout(() => {
    console.log('📧 Sending test message...');
    
    // This would normally come from the backend when a message is sent
    socket.emit('newGlobalMessage', {
      conversationId: 'test-convo-123',
      message: {
        _id: 'msg-456',
        content: 'Test message content',
        timestamp: new Date()
      },
      sender: {
        id: 'sender-789',
        name: 'Test Sender',
        type: 'admin'
      },
      receiver: {
        id: testUserId,
        name: 'Test Receiver',
        type: 'membre'
      }
    });
  }, 2000);
});

socket.on('connect_error', (error) => {
  console.error('❌ Connection error:', error);
});

socket.on('disconnect', () => {
  console.log('👋 Disconnected from server');
});

// Keep the script running for 10 seconds
setTimeout(() => {
  console.log('🏁 Test completed');
  socket.disconnect();
  process.exit(0);
}, 10000);