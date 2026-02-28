import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { authFetch } from '../utils/authFetch';
import { io } from 'socket.io-client';
import { toast } from 'react-toastify';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const { user, logout } = useAuth();
  const [chatNotifications, setChatNotifications] = useState([]);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [socket, setSocket] = useState(null);

  // Initialize Socket.IO connection
  useEffect(() => {
    if (user) {
      console.log('Initializing Socket.IO connection for user:', user);
      
      const newSocket = io('http://localhost:5000', {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 3,
        reconnectionDelay: 2000,
        timeout: 10000,
      });
      
      setSocket(newSocket);
      
      newSocket.on('connect', () => {
        console.log('Socket.IO connected with ID:', newSocket.id);
        
        // Join user's room - convert to string for consistent room naming
        const userId = user.role === 'membre' ? user.memberId : user.id;
        const roomId = String(userId); // Ensure string format
        console.log('✅ Joining Socket.IO room:', roomId, '(user role:', user.role + ')');
        newSocket.emit('join', roomId);
      });
      
      newSocket.on('connect_error', (error) => {
        console.error('❌ Socket.IO connection error:', {
          message: error.message,
          type: error.type,
          data: error.data,
          timestamp: new Date().toISOString()
        });
        // Handle different error types
        if (error.message.includes('websocket error') || error.message.includes('404')) {
          console.log('⚠️  Server might be down, retrying with polling...');
        } else if (error.message.includes('timeout')) {
          console.log('⏱️  Connection timeout, will retry...');
        }
      });
      
      newSocket.on('disconnect', (reason) => {
        console.log('🔌 Socket.IO disconnected:', reason);
      });
      
      // Listen for new chat messages
      newSocket.on('newGlobalMessage', (data) => {
        console.log('🔔 NOTIFICATION RECEIVED via Socket.IO:', {
          senderName: data.sender?.name,
          content: data.message?.content,
          receiverId: data.receiver?.id,
          conversationId: data.conversationId,
          timestamp: new Date().toISOString()
        });
        
        // Add to notification list
        const notification = {
          id: data.message._id,
          conversationId: data.conversationId,
          senderName: data.sender.name,
          content: data.message.content,
          timestamp: data.message.timestamp,
          senderId: data.sender.id
        };
        
        setChatNotifications(prev => {
          console.log('📨 Updating chat notifications. Previous count:', prev.length, 'New count:', prev.length + 1);
          return [notification, ...prev];
        });
        
        setUnreadChatCount(prev => {
          const newCount = prev + 1;
          console.log('🔢 Unread count updated:', prev, '→', newCount);
          return newCount;
        });
        
        // Show toast notification - this appears at top of screen
        try {
          toast.info(`📩 Nouveau message de ${data.sender.name}`, {
            position: 'top-right',
            autoClose: 5000,
            hideProgressBar: false,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });
          console.log('✅ Toast notification displayed for message from:', data.sender.name);
        } catch (toastError) {
          console.error('❌ Failed to show toast notification:', toastError);
        }
      });
      
      return () => {
        console.log('Disconnecting Socket.IO');
        newSocket.disconnect();
      };
    }
  }, [user]);

  // Fetch initial unread count
  useEffect(() => {
    const fetchUnreadCount = async () => {
      if (user) {
        try {
          const response = await authFetch(
            'http://localhost:5000/api/global-chat/unread-count',
            {},
            logout
          );
          
          if (response && response.ok) {
            const data = await response.json();
            setUnreadChatCount(data.unreadCount || 0);
          } else if (response && response.status === 404) {
            console.log('Global chat API not available yet');
            // Silently ignore 404 errors
          }
        } catch (error) {
          if (!error.message.includes('404')) {
            console.error('Error fetching unread count:', error);
          }
        }
      }
    };
    
    fetchUnreadCount();
  }, [user, logout]);

  // Mark chat notifications as read
  const markChatAsRead = async (conversationId) => {
    try {
      const response = await authFetch(
        `http://localhost:5000/api/global-chat/messages/conversation/${conversationId}/read`,
        { method: 'PATCH' },
        logout
      );
      
      if (response && response.ok) {
        // Remove notifications for this conversation
        setChatNotifications(prev => 
          prev.filter(notif => notif.conversationId !== conversationId)
        );
        
        // Update unread count
        const response2 = await authFetch(
          'http://localhost:5000/api/global-chat/unread-count',
          {},
          logout
        );
        
        if (response2 && response2.ok) {
          const data = await response2.json();
          setUnreadChatCount(data.unreadCount || 0);
        }
      }
    } catch (error) {
      console.error('Error marking chat as read:', error);
    }
  };

  // Clear all chat notifications
  const clearAllChatNotifications = () => {
    setChatNotifications([]);
    setUnreadChatCount(0);
  };

  const value = {
    chatNotifications,
    unreadChatCount,
    markChatAsRead,
    clearAllChatNotifications
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};