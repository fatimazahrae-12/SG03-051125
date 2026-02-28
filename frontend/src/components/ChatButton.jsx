import React, { useState, useEffect } from 'react';
import ChatWidget from './ChatWidget';
import { authFetch } from '../utils/authFetch';
import { useAuth } from '../context/AuthContext';

const ChatButton = ({ assignationId, serviceName, buttonLabel = "Chat" }) => {
  const { logout } = useAuth();
  const [showChat, setShowChat] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Fetch unread count
  const fetchUnreadCount = async () => {
    try {
      setLoading(true);
      const response = await authFetch(
        'http://localhost:5000/api/chat/unread-count',
        {},
        logout
      );
      
      // Handle network errors
      if (!response) {
        console.error('Network error: Could not fetch unread count');
        return;
      }
      
      if (response.ok) {
        const data = await response.json();
        setUnreadCount(data.unreadCount || 0);
      } else {
        // Log but don't show error to user for background polling
        console.error('Error fetching unread count:', response.status, await response.text());
      }
    } catch (error) {
      console.error('Unexpected error fetching unread count:', error);
    } finally {
      setLoading(false);
    }
  };

  // Check for unread messages periodically
  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const toggleChat = () => {
    setShowChat(!showChat);
    if (!showChat) {
      // Reset unread count when opening chat
      setUnreadCount(0);
    }
  };

  return (
    <div className="relative">
      {/* Chat Button */}
      <button
        onClick={toggleChat}
        className="relative bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-all duration-200 shadow-md hover:shadow-lg"
      >
        <i className="ri-message-3-line text-lg"></i>
        <span>{buttonLabel}</span>
        
        {/* Unread indicator */}
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Chat Widget Modal */}
      {showChat && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-2xl h-[80vh] flex flex-col">
            <ChatWidget 
              assignationId={assignationId}
              serviceName={serviceName}
              onClose={() => setShowChat(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatButton;