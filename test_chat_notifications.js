#!/usr/bin/env node
/**
 * Chat Notification System Test Script
 * Tests the complete flow: Socket.IO connection → Message send → Notification received
 */

const io = require('socket.io-client');
const http = require('http');

const API_BASE = 'http://localhost:5000';
const SOCKET_URL = 'http://localhost:5000';

// Test user IDs (use real IDs from your database)
const TEST_ADMIN_ID = '6777c32b8b8c2a1234567890'; // Replace with actual admin ID
const TEST_MEMBER_ID = '6777c32b8b8c2a0987654321'; // Replace with actual member ID

console.log('\n🧪 CHAT NOTIFICATION SYSTEM TEST\n');
console.log('━'.repeat(60));

// ============ STEP 1: Setup Socket.IO listeners ============
console.log('\n📡 STEP 1: Connecting Socket.IO clients...\n');

const adminSocket = io(SOCKET_URL, {
  transports: ['websocket', 'polling'],
  reconnection: true,
});

const memberSocket = io(SOCKET_URL, {
  transports: ['websocket', 'polling'],
  reconnection: true,
});

let adminConnected = false;
let memberConnected = false;
let adminJoined = false;
let memberJoined = false;
let notificationReceived = false;

adminSocket.on('connect', () => {
  adminConnected = true;
  console.log('✅ Admin Socket.IO connected:', adminSocket.id);
  
  // Join admin's room
  const adminRoomId = String(TEST_ADMIN_ID);
  adminSocket.emit('join', adminRoomId);
  console.log('   → Joining room:', adminRoomId);
});

adminSocket.on('connect_error', (error) => {
  console.error('❌ Admin Socket.IO error:', error.message);
});

memberSocket.on('connect', () => {
  memberConnected = true;
  console.log('✅ Member Socket.IO connected:', memberSocket.id);
  
  // Join member's room
  const memberRoomId = String(TEST_MEMBER_ID);
  memberSocket.emit('join', memberRoomId);
  console.log('   → Joining room:', memberRoomId);
});

memberSocket.on('connect_error', (error) => {
  console.error('❌ Member Socket.IO error:', error.message);
});

// Listen for join room acknowledgment
adminSocket.on('join', (data) => {
  adminJoined = true;
  console.log('✅ Admin room joined event received:', data);
});

memberSocket.on('join', (data) => {
  memberJoined = true;
  console.log('✅ Member room joined event received:', data);
});

// Listen for new message notifications
adminSocket.on('newGlobalMessage', (data) => {
  notificationReceived = true;
  console.log('\n🔔 NOTIFICATION RECEIVED ON ADMIN SOCKET:', {
    sender: data.sender?.name,
    content: data.message?.content,
    conversationId: data.conversationId,
    timestamp: new Date().toISOString()
  });
});

memberSocket.on('newGlobalMessage', (data) => {
  console.log('\n🔔 NOTIFICATION RECEIVED ON MEMBER SOCKET:', {
    sender: data.sender?.name,
    content: data.message?.content,
    timestamp: new Date().toISOString()
  });
});

memberSocket.on('messageSent', (data) => {
  console.log('\n✅ Message confirmation received:', {
    conversationId: data.conversationId,
    messageId: data.message?._id
  });
});

// ============ STEP 2: Wait for connections and send test message ============
setTimeout(async () => {
  if (!adminConnected || !memberConnected) {
    console.error('\n❌ Failed to establish Socket.IO connections');
    console.log('   Admin connected:', adminConnected);
    console.log('   Member connected:', memberConnected);
    process.exit(1);
  }
  
  console.log('\n' + '━'.repeat(60));
  console.log('\n📧 STEP 2: Sending test message via API...\n');
  
  // Send message from member to admin
  const testMessage = {
    receiverId: TEST_ADMIN_ID,
    receiverType: 'admin',
    content: `Test notification message at ${new Date().toLocaleTimeString()}`
  };
  
  console.log('Message payload:', testMessage);
  
  // Mock a POST request to send the message
  // In a real test, you'd need to authenticate first and get a valid token
  
  const postData = JSON.stringify(testMessage);
  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/global-chat/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData),
      // Add authorization header if needed
      'Authorization': 'Bearer YOUR_TOKEN_HERE'
    }
  };
  
  const req = http.request(options, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      console.log('\n📨 API Response:', {
        status: res.statusCode,
        body: data
      });
      
      // Give time for Socket.IO emissions
      setTimeout(() => {
        console.log('\n' + '━'.repeat(60));
        console.log('\n📊 TEST RESULTS:\n');
        console.log('✅ Admin connected:', adminConnected);
        console.log('✅ Member connected:', memberConnected);
        console.log('✅ Admin joined room:', adminJoined);
        console.log('✅ Member joined room:', memberJoined);
        console.log('🔔 Notification received on admin:', notificationReceived ? '✅ YES' : '❌ NO');
        
        if (notificationReceived) {
          console.log('\n✨ TEST PASSED: Notifications are working!\n');
        } else {
          console.log('\n⚠️  TEST FAILED: No notification received on admin socket');
          console.log('   Check server logs for Socket.IO emission errors\n');
        }
        
        cleanup();
      }, 3000);
    });
  });
  
  req.on('error', (error) => {
    console.error('\n❌ API request error:', error.message);
    console.log('\nNote: This test requires valid authentication token');
    console.log('For now, just verify Socket.IO connections are working.\n');
    
    setTimeout(() => {
      console.log('✅ Socket.IO connections:', {
        admin: adminConnected ? 'Connected' : 'Failed',
        member: memberConnected ? 'Connected' : 'Failed'
      });
      cleanup();
    }, 2000);
  });
  
  req.write(postData);
  req.end();
  
}, 2000);

// ============ Cleanup ============
function cleanup() {
  console.log('\n' + '━'.repeat(60) + '\n');
  adminSocket.disconnect();
  memberSocket.disconnect();
  console.log('🧹 Cleaned up Socket.IO connections\n');
  process.exit(0);
}

// Timeout after 15 seconds
setTimeout(() => {
  console.error('\n❌ Test timeout after 15 seconds');
  cleanup();
}, 15000);
