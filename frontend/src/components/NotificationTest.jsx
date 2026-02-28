import React, { useState, useEffect } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { authFetch } from '../utils/authFetch';

const NotificationTest = () => {
  const { chatNotifications, unreadChatCount, markChatAsRead } = useNotifications();
  const { user, logout } = useAuth();
  const [testMessage, setTestMessage] = useState('');
  const [availableUsers, setAvailableUsers] = useState([]);

  // Load available users for testing
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await authFetch(
          'http://localhost:5000/api/global-chat/users',
          {},
          logout
        );
        if (response && response.ok) {
          const data = await response.json();
          setAvailableUsers(data.data || []);
        } else if (response && response.status === 404) {
          console.log('Global chat users API not available yet');
          // Set dummy users for testing
          setAvailableUsers([
            { id: 'test1', name: 'Test User 1', type: 'membre', job: 'Developer' },
            { id: 'test2', name: 'Test User 2', type: 'admin', job: 'Administrator' }
          ]);
        }
      } catch (error) {
        if (!error.message.includes('404')) {
          console.error('Error loading users:', error);
        } else {
          // Set dummy users for testing when API is not available
          setAvailableUsers([
            { id: 'test1', name: 'Test User 1', type: 'membre', job: 'Developer' },
            { id: 'test2', name: 'Test User 2', type: 'admin', job: 'Administrator' }
          ]);
        }
      }
    };
    loadUsers();
  }, []);

  const sendTestMessage = async () => {
    if (!testMessage.trim() || availableUsers.length === 0) return;

    try {
      const receiver = availableUsers[0]; // Send to first available user
      const formData = new FormData();
      formData.append('receiverId', receiver.id);
      formData.append('receiverType', receiver.type);
      formData.append('content', testMessage);

      const response = await authFetch(
        'http://localhost:5000/api/global-chat/messages',
        {
          method: 'POST',
          body: formData,
        },
        logout
      );

      if (response && response.ok) {
        console.log('✅ Test message sent successfully');
        setTestMessage('');
      } else {
        console.error('❌ Failed to send test message');
      }
    } catch (error) {
      console.error('Error sending test message:', error);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg max-w-2xl mx-auto mt-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">🔔 Notification System Test</h2>
      
      {/* User Info */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-semibold text-blue-800">Current User Info:</h3>
        <p>ID: {user?.id || user?.memberId}</p>
        <p>Role: {user?.role}</p>
        <p>Name: {user?.name}</p>
        <p>Unread Count: {unreadChatCount}</p>
      </div>

      {/* Available Users */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">Available Users:</h3>
        <div className="space-y-2">
          {availableUsers.slice(0, 3).map(user => (
            <div key={`${user.type}-${user.id}`} className="p-2 bg-gray-100 rounded">
              <span className="font-medium">{user.name}</span> 
              <span className="text-sm text-gray-600 ml-2">({user.type})</span>
            </div>
          ))}
        </div>
      </div>

      {/* Test Message Form */}
      <div className="mb-6">
        <h3 className="font-semibold mb-2">Send Test Message:</h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={testMessage}
            onChange={(e) => setTestMessage(e.target.value)}
            placeholder="Enter test message..."
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
          />
          <button
            onClick={sendTestMessage}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Send
          </button>
        </div>
      </div>

      {/* Current Notifications */}
      <div>
        <h3 className="font-semibold mb-2">Current Notifications ({chatNotifications.length}):</h3>
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {chatNotifications.length === 0 ? (
            <p className="text-gray-500 italic">No notifications</p>
          ) : (
            chatNotifications.map(notification => (
              <div key={notification.id} className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-yellow-800">{notification.senderName}</p>
                    <p className="text-sm text-yellow-700">{notification.content}</p>
                    <p className="text-xs text-yellow-600">
                      {new Date(notification.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                  <button
                    onClick={() => markChatAsRead(notification.conversationId)}
                    className="text-xs text-yellow-700 hover:text-yellow-900 underline"
                  >
                    Mark as read
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Debug Info */}
      <div className="mt-6 p-4 bg-gray-100 rounded-lg">
        <h3 className="font-semibold mb-2">Debug Info:</h3>
        <p className="text-sm">Check browser console for Socket.IO logs</p>
        <p className="text-sm">Look for connection messages and notification events</p>
      </div>
    </div>
  );
};

export default NotificationTest;