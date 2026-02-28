import React, { useState, useEffect, useRef, useCallback } from 'react';
import { authFetch } from '../utils/authFetch';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { toast } from 'react-toastify';
import { io } from 'socket.io-client';

const ChatGlobalWidget = ({ onClose, selectedUser = null }) => {
  const { user, logout } = useAuth();
  const { markChatAsRead } = useNotifications();
  const [availableUsers, setAvailableUsers] = useState([]);
  const [recentConversations, setRecentConversations] = useState([]);
  const [newlyUpdatedConvs, setNewlyUpdatedConvs] = useState(new Set()); // Track conversations that just received messages
  const [newMessages, setNewMessages] = useState(new Set()); // Track unread/new messages in current conversation
  const [selectedRecipient, setSelectedRecipient] = useState(selectedUser);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [editingMessage, setEditingMessage] = useState(null);
  const [activeMenu, setActiveMenu] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const socketRef = useRef(null);
  const [conversationId, setConversationId] = useState('');

  // Scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load available users
  useEffect(() => {
    const loadAvailableUsers = async () => {
      try {
        const response = await authFetch(
          'http://localhost:5000/api/global-chat/users',
          {},
          logout
        );
        
        if (response && response.ok) {
          const data = await response.json();
          setAvailableUsers(data.data || []);
        }
      } catch (err) {
        console.error('Error loading available users:', err);
      }
    };

    loadAvailableUsers();
  }, []);

  // Load recent conversations function (shared between useEffects)
  const loadRecentConversations = useCallback(async () => {
    try {
      const response = await authFetch(
        'http://localhost:5000/api/global-chat/conversations/recent',
        {},
        logout
      );
      
      if (response && response.ok) {
        const data = await response.json();
        const conversations = data.data || [];
        
        // Sort by most recent message first (descending timestamp)
        const sortedConversations = conversations.sort((a, b) => {
          const timeA = new Date(a.lastMessageTime).getTime();
          const timeB = new Date(b.lastMessageTime).getTime();
          return timeB - timeA; // Newest first
        });
        
        setRecentConversations(sortedConversations);
        console.log('✅ Recent conversations loaded:', sortedConversations.length, 'conversations');
        console.log('📊 Sorted conversations:', sortedConversations.map(c => ({
          name: c.otherUserName,
          unread: c.unreadCount,
          time: new Date(c.lastMessageTime).toLocaleTimeString('fr-FR')
        })));
      } else {
        console.warn('❌ Failed to load conversations:', response?.status);
      }
    } catch (err) {
      console.error('❌ Error loading recent conversations:', err);
    }
  }, [logout]);

  // Initial load of recent conversations on mount
  useEffect(() => {
    loadRecentConversations();
  }, [loadRecentConversations]);

  // Auto-refresh conversations every 30 seconds when chat is open
  useEffect(() => {
    const refreshInterval = setInterval(() => {
      loadRecentConversations();
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(refreshInterval);
  }, [loadRecentConversations]);

  // Initialize Socket.IO connection
  useEffect(() => {
    const socket = io('http://localhost:5000');
    socketRef.current = socket;
    
    // Join user's room
    const userId = user.role === 'membre' ? user.memberId : user.id;
    socket.emit('join', userId);
    console.log(`🔗 Socket.IO connected. Joined room:`, userId);
    
    // Listen for connection
    socket.on('connect', () => {
      console.log('✅ Socket.IO connection established');
    });
    
    // Listen for new messages - immediately refresh conversations so sender appears at top
    socket.on('newGlobalMessage', (data) => {
      console.log('📨 Received newGlobalMessage event:', {
        from: data.sender?.name,
        conversationId: data.conversationId,
        hasMessage: !!data.message
      });
      
      // Track this conversation as recently updated
      setNewlyUpdatedConvs(prev => {
        const newSet = new Set(prev);
        newSet.add(data.sender.id);
        // Auto-remove after 3 seconds
        setTimeout(() => {
          setNewlyUpdatedConvs(current => {
            const updated = new Set(current);
            updated.delete(data.sender.id);
            return updated;
          });
        }, 3000);
        return newSet;
      });
      
      // If this message is for the current conversation
      if (selectedRecipient && 
          ((data.sender.id === selectedRecipient.id) || 
           (data.receiver.id === selectedRecipient.id))) {
        setMessages(prev => [...prev, data.message]);
        // Mark this message as new/unread
        setNewMessages(prev => new Set([...prev, data.message._id]));
        
        // Ensure scrolling to bottom on new message
        setTimeout(scrollToBottom, 100);

        // Auto-remove new marker after 5 seconds
        setTimeout(() => {
          setNewMessages(prev => {
            const updated = new Set(prev);
            updated.delete(data.message._id);
            return updated;
          });
        }, 5000);
        toast.info(`Nouveau message de ${data.sender.name}`, {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      }
      
      // Immediately refresh recent conversations so recent sender appears at top
      console.log('🔄 Refreshing conversations after new message...');
      loadRecentConversations();
    });
    
    // Listen for message sent confirmation
    socket.on('messageSent', (data) => {
      console.log('✅ messageSent event received:', data.conversationId);
    });
    
    socket.on('disconnect', () => {
      console.log('⚠️ Socket.IO disconnected');
    });
    
    return () => {
      socket.disconnect();
    };
  }, [user, selectedRecipient, loadRecentConversations]);
  
  // Load messages when recipient is selected or changed
  useEffect(() => {
    if (selectedRecipient) {
      loadConversation();
    }
  }, [selectedRecipient]);
  
  // Handle selectedUser prop changes
  useEffect(() => {
    if (selectedUser && selectedUser.id !== selectedRecipient?.id) {
      setSelectedRecipient(selectedUser);
    }
  }, [selectedUser, selectedRecipient]);

  const loadConversation = async () => {
    if (!selectedRecipient) return;
    
    try {
      setLoading(true);
      setError('');
      // Clear new messages tracking when loading conversation
      setNewMessages(new Set());
      
      const response = await authFetch(
        `http://localhost:5000/api/global-chat/messages/conversation/${selectedRecipient.id}/${selectedRecipient.type}`,
        {},
        logout
      );
      
      if (response && response.ok) {
        const data = await response.json();
        setMessages(data.data || []);
        setConversationId(data.conversationId);
        
        // Scroll to bottom after loading conversation
        setTimeout(scrollToBottom, 100);

        // Mark messages as read when opening conversation
        if (data.conversationId) {
          await markChatAsRead(data.conversationId);
          // Refresh conversations list
          await loadRecentConversations();
        }
      } else {
        setError('Impossible de charger la conversation');
      }
    } catch (err) {
      setError('Erreur lors du chargement de la conversation');
      console.error('Error loading conversation:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle file selection
  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => {
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        toast.error(`${file.name} dépasse la limite de 5MB`);
        return false;
      }
      return true;
    });
    setSelectedFiles(prev => {
      const updated = [...prev, ...validFiles];
      console.log('Files selected:', updated.map(f => ({ name: f.name, size: f.size })));
      return updated;
    });
    // Reset input so same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Send message
  const sendMessage = async (e) => {
    e.preventDefault();
    
    if ((!newMessage.trim() && selectedFiles.length === 0) || !selectedRecipient || loading) {
      console.warn('Send blocked:', { 
        messageEmpty: !newMessage.trim(), 
        filesEmpty: selectedFiles.length === 0,
        hasRecipient: !!selectedRecipient,
        isLoading: loading 
      });
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      const formData = new FormData();
      formData.append('receiverId', String(selectedRecipient.id));
      formData.append('receiverType', String(selectedRecipient.type));
      formData.append('content', newMessage.trim() || ''); // Allow empty if files exist
      
      // Add files to form data
      selectedFiles.forEach((file, index) => {
        formData.append('attachments', file);
        console.log(`File ${index + 1}:`, file.name, file.size, file.type);
      });
      
      console.log('Sending message:', {
        receiverId: selectedRecipient.id,
        hasContent: !!newMessage.trim(),
        fileCount: selectedFiles.length
      });
      
      const response = await authFetch(
        'http://localhost:5000/api/global-chat/messages',
        {
          method: 'POST',
          body: formData,
        },
        logout
      );
      
      if (response && response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, data.data]);
        setNewMessage('');
        setSelectedFiles([]);
        console.log('Message sent successfully');
        toast.success('Message envoyé avec succès');
        
        // Scroll to bottom after sending
        setTimeout(scrollToBottom, 100);
        
        await loadRecentConversations();
      } else {
        const errorData = await response.json();
        const errorMsg = errorData.message || `Erreur: ${response.status} ${response.statusText}`;
        console.error('Send failed:', { status: response.status, message: errorMsg });
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err) {
      console.error('Unexpected error sending message:', err);
      setError(err.message || 'Erreur inattendue lors de l\'envoi du message');
      toast.error(err.message || 'Erreur inattendue');
    } finally {
      setLoading(false);
    }
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Format date for messages
  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return "Aujourd'hui";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Hier";
    } else {
      return date.toLocaleDateString('fr-FR');
    }
  };

  // Format time for conversation list
  const formatConversationTime = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Hier";
    } else {
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
    }
  };

  // Group messages by date
  const groupMessagesByDate = (msgs) => {
    const groups = {};
    const userId = user.role === 'membre' ? user.memberId : user.id;
    
    // Sort messages by timestamp (ascending - oldest first)
    const sortedMsgs = [...msgs].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    
    sortedMsgs.forEach(msg => {
      // Filter out messages deleted for this user
      if (msg.deletedFor?.includes(userId)) return;
      
      const dateKey = new Date(msg.timestamp).toDateString();
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(msg);
    });
    return groups;
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setActiveMenu(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const handleEditMessage = (message) => {
    setEditingMessage(message);
    setNewMessage(message.content);
    setActiveMenu(null);
  };

  const cancelEdit = () => {
    setEditingMessage(null);
    setNewMessage('');
  };

  const deleteForMe = async (messageId) => {
    try {
      const response = await authFetch(
        `http://localhost:5000/api/global-chat/messages/${messageId}/delete-for-me`,
        { method: 'DELETE' },
        logout
      );
      if (response && response.ok) {
        setMessages(prev => prev.filter(m => m._id !== messageId));
        toast.success('Message supprimé pour moi');
      } else {
        // Fallback UI update and surface server error when available
        setMessages(prev => prev.filter(m => m._id !== messageId));
        if (response) {
          try {
            const err = await response.json();
            console.error('Delete for me failed:', err);
            toast.error(err.message || 'Erreur lors de la suppression');
          } catch (e) {
            toast.error('Erreur lors de la suppression');
          }
        } else {
          toast.error('Erreur réseau lors de la suppression');
        }
      }
      setActiveMenu(null);
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Erreur lors de la suppression');
      setActiveMenu(null);
    }
  };

  const deleteForAll = async (messageId) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce message pour tout le monde ?')) return;
    try {
      const response = await authFetch(
        `http://localhost:5000/api/global-chat/messages/${messageId}/delete-for-all`,
        { method: 'DELETE' },
        logout
      );
      if (response && response.ok) {
        setMessages(prev => prev.map(m => 
          m._id === messageId ? { ...m, content: 'Ce message a été supprimé', isDeletedForAll: true, attachments: [] } : m
        ));
        toast.success('Message supprimé pour tous');

        // Notify others via socket
        if (socketRef.current) {
          socketRef.current.emit('messageDeleted', { messageId, conversationId });
        }
        setActiveMenu(null);
      } else {
        if (response) {
          try {
            const err = await response.json();
            console.error('Delete for all failed:', err);
            toast.error(err.message || 'Erreur lors de la suppression');
          } catch (e) {
            toast.error('Erreur lors de la suppression');
          }
        } else {
          toast.error('Erreur réseau lors de la suppression');
        }
        setActiveMenu(null);
      }
    } catch (err) {
      console.error('Delete all error:', err);
      toast.error('Erreur lors de la suppression');
      setActiveMenu(null);
    }
  };

  const updateMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !editingMessage) return;

    try {
      setLoading(true);
      const response = await authFetch(
        `http://localhost:5000/api/global-chat/messages/${editingMessage._id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: newMessage.trim() }),
        },
        logout
      );

      if (response && response.ok) {
        const data = await response.json();
        setMessages(prev => prev.map(m => m._id === data.data._id ? data.data : m));
        setEditingMessage(null);
        setNewMessage('');
        toast.success('Message mis à jour');
        setActiveMenu(null);
      }
    } catch (err) {
      if (err && err.message) console.error('Update error:', err.message);
      toast.error('Erreur lors de la mise à jour');
      setActiveMenu(null);
    } finally {
      setLoading(false)
    }
  };

  const groupedMessages = groupMessagesByDate(messages);

  // Show conversation list or new chat selection
  if (!selectedRecipient) {
    // New chat selection view
    if (showNewChat) {
      return (
        <div className="flex flex-col h-full bg-white rounded-lg shadow-lg border border-gray-200">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-indigo-50">
            <div className="flex items-center">
              <button
                onClick={() => setShowNewChat(false)}
                className="mr-3 text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
              >
                <i className="ri-arrow-left-line text-xl"></i>
              </button>
              <div>
                <h3 className="font-semibold text-gray-800">Nouveau message</h3>
                <p className="text-sm text-gray-600">Sélectionnez un utilisateur</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>

          {/* User Selection */}
          <div className="flex-1 overflow-y-auto p-4">
            {availableUsers.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <i className="ri-user-search-line text-3xl mb-2"></i>
                <p>Aucun utilisateur disponible</p>
              </div>
            ) : (
              <div className="space-y-2">
                {availableUsers.map((userItem) => (
                  <div
                    key={`${userItem.type}-${userItem.id}`}
                    onClick={() => setSelectedRecipient(userItem)}
                    className="flex items-center p-3 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 cursor-pointer transition-colors"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-full flex items-center justify-center text-white font-medium">
                      {userItem.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="ml-3 flex-1">
                      <div className="flex items-center">
                        <span className="font-medium text-gray-800">{userItem.name}</span>
                        {userItem.type === 'admin' && (
                          <span className="ml-2 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">
                            Admin
                          </span>
                        )}
                      </div>
                      {userItem.job && (
                        <p className="text-sm text-gray-600">{userItem.job}</p>
                      )}
                    </div>
                    <i className="ri-arrow-right-s-line text-gray-400"></i>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    // Recent conversations view
    return (
      <div className="flex flex-col h-full bg-white rounded-lg shadow-lg border border-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-indigo-50">
          <div>
            <h3 className="font-semibold text-gray-800">Messages</h3>
            <p className="text-sm text-gray-600">Vos récentes conversations</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowNewChat(true)}
              className="p-2 text-purple-600 hover:bg-purple-100 rounded-full transition-colors"
              title="Nouveau message"
            >
              <i className="ri-edit-line text-xl"></i>
            </button>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
            >
              <i className="ri-close-line text-xl"></i>
            </button>
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {recentConversations.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <i className="ri-message-line text-4xl mb-3 opacity-50"></i>
              <p className="text-lg font-medium">Aucune conversation</p>
              <p className="text-sm mt-1">Commencez une nouvelle conversation</p>
              <button
                onClick={() => setShowNewChat(true)}
                className="mt-4 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
              >
                Nouveau message
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {recentConversations.map((conversation) => (
                <div
                  key={conversation.otherUserId}
                  onClick={() => {
                    setSelectedRecipient({
                      id: conversation.otherUserId,
                      name: conversation.otherUserName,
                      type: conversation.otherUserType,
                      job: conversation.otherUserJob,
                      email: conversation.otherUserEmail,
                      isAdmin: conversation.otherUserType === 'admin'
                    });
                  }}
                  className={`flex items-center p-3 hover:bg-gray-50 cursor-pointer transition-all duration-200 ${
                    conversation.unreadCount > 0 
                      ? 'bg-gradient-to-r from-purple-50 to-indigo-50 border-l-4 border-purple-500' 
                      : 'hover:border-l-2 hover:border-gray-200'
                  } ${newlyUpdatedConvs.has(conversation.otherUserId) ? 'animate-pulse ring-2 ring-green-400 ring-opacity-50' : ''}`}
                >
                  {/* Avatar */}
                  <div className={`relative w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0 ${
                    conversation.unreadCount > 0 
                      ? 'bg-gradient-to-br from-purple-500 to-indigo-600 ring-2 ring-purple-300 ring-offset-1' 
                      : 'bg-gradient-to-br from-gray-400 to-gray-500'
                  }`}>
                    {conversation.otherUserName.charAt(0).toUpperCase()}
                    {/* Online indicator for unread conversations */}
                    {conversation.unreadCount > 0 && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>

                  {/* Conversation info */}
                  <div className="ml-3 flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <h4 className={`text-sm truncate ${
                          conversation.unreadCount > 0 
                            ? 'text-gray-900 font-bold' 
                            : 'text-gray-700 font-medium'
                        }`}>
                          {conversation.otherUserName}
                        </h4>
                        {conversation.otherUserType === 'admin' && (
                          <span className="bg-yellow-100 text-yellow-700 text-xs px-1.5 py-0.5 rounded-full">
                            Admin
                          </span>
                        )}
                      </div>
                      <span className={`text-xs flex-shrink-0 ${
                        conversation.unreadCount > 0 ? 'text-gray-700 font-medium' : 'text-gray-500'
                      }`}>
                        {formatConversationTime(conversation.lastMessageTime)}
                      </span>
                    </div>

                    {/* Last message preview */}
                    <div className="flex items-start gap-1 mt-1">
                      {conversation.lastMessageHasAttachments && (
                        <i className="ri-attachment-line text-gray-500 flex-shrink-0 text-xs mt-0.5"></i>
                      )}
                      <p className={`text-sm truncate flex-1 ${
                        conversation.unreadCount > 0 
                          ? 'text-gray-800 font-semibold' 
                          : 'text-gray-600'
                      }`}>
                        {conversation.lastMessageContent || (conversation.lastMessageHasAttachments ? '📎 Fichier joint' : 'Message vide')}
                      </p>
                    </div>
                  </div>

                  {/* Unread badge with enhanced visibility */}
                  {conversation.unreadCount > 0 && (
                    <div className="ml-2 flex-shrink-0 animate-bounce">
                      <span className="inline-flex items-center justify-center px-2.5 py-1 text-xs font-bold text-white bg-gradient-to-br from-red-500 to-red-600 rounded-full shadow-lg ring-2 ring-red-300 animate-pulse">
                        {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-indigo-50">
        <div className="flex items-center">
          <button
            onClick={() => setSelectedRecipient(null)}
            className="mr-3 text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
          >
            <i className="ri-arrow-left-line text-xl"></i>
          </button>
          <div>
            <div className="flex items-center">
              <h3 className="font-semibold text-gray-800">{selectedRecipient.name}</h3>
              {selectedRecipient.type === 'admin' && (
                <span className="ml-2 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">
                  Admin
                </span>
              )}
            </div>
            {selectedRecipient.job && (
              <p className="text-sm text-gray-600">{selectedRecipient.job}</p>
            )}
          </div>
        </div>
        <button 
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
        >
          <i className="ri-close-line text-xl"></i>
        </button>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {loading && messages.length === 0 && (
          <div className="text-center py-4 text-gray-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto"></div>
            <p className="mt-2">Chargement des messages...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm">
            <i className="ri-error-warning-line mr-2"></i>
            {error}
          </div>
        )}

        {!loading && messages.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <i className="ri-chat-off-line text-4xl mb-3 opacity-50"></i>
            <p className="text-lg font-medium">Aucune conversation</p>
            <p className="text-sm mt-1">Commencez par envoyer un message</p>
          </div>
        )}

        {Object.entries(groupedMessages).map(([dateKey, dateMessages]) => (
          <div key={dateKey}>
            <div className="text-center my-4">
              <span className="inline-block bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                {formatDate(dateMessages[0].timestamp)}
              </span>
            </div>
            
            {/* Render messages in chronological order (oldest first) */}
            {dateMessages.map((message) => {
              const currentUserId = String(user.role === 'membre' ? user.memberId : user.id);
              const isOwnMessage = String(message.senderId) === currentUserId;
              const isAdminMessage = message.senderType === 'admin';
              const isNewMessage = newMessages.has(message._id);
              
              return (
                <div 
                  key={message._id} 
                  className={`flex mb-6 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'} max-w-[85%] relative group`}>
                    {/* Message Action Menu Trigger */}
                    {!message.isDeletedForAll && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenu(activeMenu === message._id ? null : message._id);
                        }}
                        className={`absolute top-0 ${isOwnMessage ? '-left-8' : '-right-8'} p-1 text-gray-400 hover:text-gray-600 transition-colors z-10`}
                        title="Options"
                      >
                        <i className="ri-more-2-fill text-lg"></i>
                      </button>
                    )}

                    {/* Action Menu Dropdown */}
                    {activeMenu === message._id && (
                      <div 
                        className={`absolute z-30 top-8 ${isOwnMessage ? 'right-0' : 'left-0'} bg-white border border-gray-200 rounded-lg shadow-xl py-1 w-44 overflow-hidden`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isOwnMessage && !message.isDeletedForAll && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditMessage(message);
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                          >
                            <i className="ri-edit-line mr-2 text-blue-500"></i> Modifier
                          </button>
                        )}
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteForMe(message._id);
                          }}
                          className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                        >
                          <i className="ri-delete-bin-line mr-2 text-orange-500"></i> Supprimer pour moi
                        </button>
                        {isOwnMessage && !message.isDeletedForAll && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteForAll(message._id);
                            }}
                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
                          >
                            <i className="ri-delete-bin-7-line mr-2"></i> Supprimer pour tous
                          </button>
                        )}
                      </div>
                    )}

                    {/* Sender name and role */}
                    <div className={`text-xs font-semibold mb-1.5 flex items-center ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                      <span className={isAdminMessage ? 'text-yellow-700' : 'text-gray-700'}>
                        {message.senderName}
                      </span>
                      {message.isEdited && (
                        <span className="ml-2 text-gray-400 font-normal italic">(edited)</span>
                      )}
                      {isAdminMessage && (
                        <span className="ml-2 bg-yellow-100 text-yellow-800 text-xs px-2 py-0.5 rounded-full font-medium">
                          Admin
                        </span>
                      )}
                      {/* New message indicator */}
                      {isNewMessage && (
                        <span className="ml-2 bg-green-500 text-white text-xs px-2 py-0.5 rounded-full font-bold animate-pulse">
                          NEW
                        </span>
                      )}
                    </div>

                    {/* Message bubble */}
                    <div 
                      className={`px-4 py-3 rounded-lg shadow-sm relative ${
                        message.isDeletedForAll
                          ? 'bg-gray-50 text-gray-400 italic border border-gray-200'
                          : isOwnMessage 
                          ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-br-none' 
                          : isAdminMessage
                          ? 'bg-gradient-to-br from-yellow-50 to-orange-50 text-gray-800 border-l-4 border-yellow-400 rounded-bl-none'
                          : 'bg-gradient-to-br from-gray-100 to-gray-150 text-gray-800 rounded-bl-none'
                      } ${isNewMessage ? 'ring-2 ring-green-400 ring-opacity-50 animate-pulse' : ''}`}
                    >
                      {message.content && (
                        <div className="whitespace-pre-wrap break-words">
                          {message.content}
                        </div>
                      )}
                      
                      {/* Files display */}
                      {message.attachments && message.attachments.length > 0 && (
                        <div className={`mt-2 space-y-1 ${message.content ? 'border-t border-opacity-30 pt-2' : ''} ${isOwnMessage ? 'border-blue-300' : 'border-gray-300'}`}>
                          {message.attachments.map((file, idx) => (
                            <a
                              key={idx}
                              href={file.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`flex items-center p-1.5 rounded text-xs no-underline hover:underline ${
                                isOwnMessage 
                                  ? 'bg-blue-400 text-white hover:bg-blue-300'
                                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                              }`}
                            >
                              <i className="ri-download-cloud-line mr-1"></i>
                              <span className="truncate">{file.originalName}</span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Timestamp */}
                    <div 
                      className={`text-xs mt-1.5 flex items-center ${
                        isOwnMessage ? 'text-blue-600' : 'text-gray-500'
                      }`}
                    >
                      {formatTime(message.timestamp)}
                      {isNewMessage && (
                        <i className="ri-notification-badge-fill text-green-500 ml-1 animate-bounce"></i>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200">
        {/* File preview section */}
        {selectedFiles.length > 0 && (
          <div className="bg-gray-50 p-3 border-b border-gray-200">
            <p className="text-xs font-semibold text-gray-600 mb-2">Fichiers jointes ({selectedFiles.length})</p>
            <div className="space-y-1">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between bg-white p-2 rounded border border-gray-200">
                  <div className="flex items-center flex-1 min-w-0">
                    <i className="ri-file-line text-gray-400 mr-2"></i>
                    <span className="text-xs text-gray-700 truncate">{file.name}</span>
                    <span className="text-xs text-gray-500 ml-2 flex-shrink-0">({(file.size / 1024).toFixed(1)}KB)</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="ml-2 text-gray-400 hover:text-red-500 p-1"
                  >
                    <i className="ri-close-line text-sm"></i>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={editingMessage ? updateMessage : sendMessage} className="p-4 space-y-2">
          {editingMessage && (
            <div className="flex items-center justify-between bg-blue-50 p-2 rounded-lg border border-blue-100 mb-2">
              <div className="flex items-center text-blue-700 text-xs font-medium">
                <i className="ri-edit-line mr-2"></i>
                Modification du message...
              </div>
              <button 
                type="button" 
                onClick={cancelEdit}
                className="text-blue-500 hover:text-blue-700 p-1"
              >
                <i className="ri-close-line text-lg"></i>
              </button>
            </div>
          )}
          <div className="flex items-end space-x-2">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              disabled={loading}
            />
            {!editingMessage && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={loading}
                className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Joindre un fichier"
              >
                <i className="ri-attachment-line text-xl"></i>
              </button>
            )}

            <div className="flex-1">
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder={editingMessage ? "Modifier le message..." : "Tapez votre message..."}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                rows="2"
                disabled={loading}
              />
            </div>
            
            <button
              type="submit"
              disabled={loading || (!newMessage.trim() && selectedFiles.length === 0)}
              className="p-2 bg-purple-500 text-white rounded-full hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title={editingMessage ? "Confirmer" : "Envoyer"}
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <i className={editingMessage ? "ri-check-line text-xl" : "ri-send-plane-fill text-xl"}></i>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatGlobalWidget;
