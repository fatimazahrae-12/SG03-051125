import React, { useState, useEffect, useRef } from 'react';
import { authFetch } from '../utils/authFetch';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const ChatWidget = ({ assignationId, serviceName, onClose }) => {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  
  // Debug logging
  useEffect(() => {
    console.log('ChatWidget mounted with:', { assignationId, serviceName, userId: user?.memberId });
  }, [assignationId, serviceName, user]);

  // Scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch messages
  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('Fetching messages for assignation:', assignationId);
      
      // Check if user is authenticated before making request
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Vous devez vous reconnecter pour accéder au chat.');
        console.error('No token found');
        return;
      }
      
      const response = await authFetch(
        `http://localhost:5000/api/chat/messages/assignation/${assignationId}`,
        {},
        logout
      );
      
      // Handle case where authFetch returns null (authentication error)
      if (!response) {
        // Don't set error here as authFetch already handles redirection
        console.log('Authentication failed, redirecting to login');
        return;
      }
      
      // Handle HTTP errors
      if (!response.ok) {
        if (response.status === 404) {
          setError('Conversation non trouvée.');
        } else if (response.status === 403) {
          setError('Accès non autorisé à cette conversation.');
        } else if (response.status === 401) {
          setError('Session expirée. Veuillez vous reconnecter.');
        } else {
          try {
            // Clone the response to avoid consuming the body stream
            const responseClone = response.clone();
            const errorData = await responseClone.json();
            setError(errorData.message || `Erreur ${response.status}: ${response.statusText}`);
          } catch (jsonError) {
            try {
              // If JSON parsing fails, try to get text
              const responseClone = response.clone();
              const errorText = await responseClone.text();
              setError(errorText || `Erreur ${response.status}: ${response.statusText}`);
            } catch (textError) {
              // If both fail, use the status
              setError(`Erreur ${response.status}: ${response.statusText}`);
            }
          }
        }
        return;
      }
      
      // Success case
      const data = await response.json();
      const newMessages = data.data || [];
      
      // Check for new messages (for notifications when SSE is not working)
      const currentMessageIds = messages.map(m => m._id);
      const newIncomingMessages = newMessages.filter(msg => 
        !currentMessageIds.includes(msg._id) && 
        msg.senderId !== user.memberId &&
        msg.senderType !== user.role
      );
      
      // Show notifications for new messages detected via polling
      if (newIncomingMessages.length > 0) {
        console.log('Polling: Found new messages, showing notifications');
        newIncomingMessages.forEach(msg => {
          try {
            toast.info(`${msg.senderName} a envoyé un message`);
            console.log('Polling: Notification shown for message from', msg.senderName);
          } catch (toastError) {
            console.error('Polling: Toast notification failed:', toastError);
          }
        });
      }
      
      setMessages(newMessages);
      
    } catch (err) {
      setError('Erreur inattendue lors du chargement des messages');
      console.error('Unexpected error in fetchMessages:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load messages on component mount
  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000);

    const token = localStorage.getItem('token');
    let es;
    if (token) {
      console.log('Setting up SSE connection for chat notifications...');
      es = new EventSource(`http://localhost:5000/api/chat/events?token=${token}`);
      
      es.onopen = () => {
        console.log('SSE connection opened successfully');
      };
      
      es.onerror = (error) => {
        console.error('SSE connection error:', error);
      };
      
      es.onmessage = (e) => {
        console.log('SSE message received:', e.data);
        try {
          const payload = JSON.parse(e.data);
          console.log('SSE parsed payload:', payload);
          
          // Handle different event types
          if (payload.type === 'ping') {
            console.log('SSE: Received ping (connection test)');
            return;
          }
          
          if (payload.type === 'message') {
            const msg = payload?.message;
            const targetAssignId = msg?.assignationId?._id || msg?.assignationId || payload?.assignationId;
            console.log('SSE message details:', { 
              payload, 
              msg, 
              targetAssignId, 
              currentAssignationId: assignationId, 
              senderId: msg?.senderId, 
              currentUserId: user?.memberId 
            });
            
            if (targetAssignId?.toString() === assignationId?.toString()) {
              console.log('SSE: Message matches current chat, adding to messages');
              setMessages((prev) => [...prev, msg]);
              
              if (msg?.senderId !== user.memberId) {
                console.log('SSE: Showing notification for message from', msg?.senderName);
                try {
                  toast.info(`${msg?.senderName} a envoyé un message`);
                  console.log('SSE: Notification shown successfully');
                } catch (toastError) {
                  console.error('SSE: Toast notification failed:', toastError);
                }
              } else {
                console.log('SSE: Not showing notification - message is from current user');
              }
            } else {
              console.log('SSE: Message filtered out - different assignation');
            }
          }
        } catch (err) {
          console.error('SSE parse error:', err, 'Raw data:', e.data);
        }
      };
    } else {
      console.log('No token found, SSE connection not established');
    }

    return () => {
      clearInterval(interval);
      if (es) es.close();
    };
  }, [assignationId]);

  // Handle file selection
  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);
    const validFiles = files.filter(file => {
      const maxSize = 5 * 1024 * 1024; // 5MB
      const validTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/plain',
        'image/jpeg',
        'image/png'
      ];
      
      if (file.size > maxSize) {
        alert(`Le fichier ${file.name} dépasse la taille maximale de 5MB`);
        return false;
      }
      
      if (!validTypes.includes(file.type)) {
        alert(`Type de fichier non supporté pour ${file.name}`);
        return false;
      }
      
      return true;
    });
    
    setAttachments(prev => [...prev, ...validFiles]);
  };

  // Remove attachment
  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Send message
  const sendMessage = async (e) => {
    e.preventDefault();
    
    if ((!newMessage.trim() && attachments.length === 0) || loading) {
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      const formData = new FormData();
      formData.append('assignationId', assignationId);
      formData.append('content', newMessage.trim());
      
      attachments.forEach(file => {
        formData.append('attachments', file);
      });
      
      const response = await authFetch(
        'http://localhost:5000/api/chat/messages',
        {
          method: 'POST',
          body: formData,
        },
        logout
      );
      
      // Handle network errors
      if (!response) {
        setError('Impossible d\'envoyer le message. Vérifiez votre connexion internet.');
        console.error('Network error: authFetch returned null for sendMessage');
        return;
      }
      
      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, data.data]);
        setNewMessage('');
        setAttachments([]);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        let errorMessage = 'Erreur lors de l\'envoi du message';
        try {
          // Clone the response to avoid consuming the body stream
          const responseClone = response.clone();
          const errorData = await responseClone.json();
          errorMessage = errorData.message || errorMessage;
        } catch (parseError) {
          try {
            // If JSON parsing fails, try to get text
            const responseClone = response.clone();
            const errorText = await responseClone.text();
            if (errorText) errorMessage = errorText;
          } catch (textError) {
            // If both fail, use the status text
            errorMessage = `Erreur ${response.status}: ${response.statusText}`;
          }
        }
        setError(errorMessage);
      }
    } catch (err) {
      setError('Erreur inattendue lors de l\'envoi du message');
      console.error('Unexpected error in sendMessage:', err);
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

  // Format date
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

  // Group messages by date
  const groupMessagesByDate = (msgs) => {
    const groups = {};
    msgs.forEach(msg => {
      const dateKey = new Date(msg.timestamp).toDateString();
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(msg);
    });
    return groups;
  };

  const groupedMessages = groupMessagesByDate(messages);

  return (
    <div className="flex flex-col h-full bg-white rounded-lg shadow-lg border border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-indigo-50">
        <div>
          <h3 className="font-semibold text-gray-800">Chat - {serviceName}</h3>
          <p className="text-sm text-gray-600">Communication sécurisée</p>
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

        {Object.entries(groupedMessages).map(([dateKey, dateMessages]) => (
          <div key={dateKey}>
            <div className="text-center my-4">
              <span className="inline-block bg-gray-100 text-gray-600 text-xs px-3 py-1 rounded-full">
                {formatDate(dateMessages[0].timestamp)}
              </span>
            </div>
            
            {dateMessages.map((message) => {
              const isOwnMessage = message.senderId === user.memberId;
              const isAdminMessage = message.senderType === 'admin';
              const isAdminUser = user.role === 'admin';
              
              // Debug logging to see what data we have
              console.log('Message data:', {
                senderName: message.senderName,
                senderType: message.senderType,
                senderId: message.senderId,
                userId: user?.memberId,
                isAdminMessage,
                content: message.content
              });
              
              return (
                <div 
                  key={message._id} 
                  className={`flex mb-4 ${
                    isAdminMessage ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div 
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                      isAdminMessage 
                        ? 'bg-blue-500 text-white rounded-br-md shadow-lg' 
                        : 'bg-gray-100 text-gray-800 rounded-bl-md border border-gray-200'
                    }`}
                  >
                    {/* Sender info for member messages */}
                    {!isAdminMessage && (
                      <div className="text-xs font-semibold mb-2 flex items-center">
                        <span className={isAdminUser ? 'text-blue-600' : 'text-gray-700'}>
                          {message.senderName || 'Unknown Member'}
                        </span>
                        <span className="ml-2 bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full">
                          Membre
                        </span>
                      </div>
                    )}
                    
                    {/* Admin badge for admin messages */}
                    {isAdminMessage && (
                      <div className="text-xs font-semibold mb-2 text-blue-100 flex items-center">
                        <span>Admin</span>
                        <span className="ml-2 bg-yellow-400 text-yellow-900 text-xs px-2 py-0.5 rounded-full">
                          {message.senderName || 'Unknown Admin'}
                        </span>
                      </div>
                    )}
                  
                    {/* Message content */}
                    <div className={`whitespace-pre-wrap break-words ${
                      isAdminMessage ? 'text-white' : 'text-gray-800'
                    }`}>
                      {message.content}
                    </div>
                  
                    {/* Attachments */}
                    {message.attachments && message.attachments.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {message.attachments.map((attachment, idx) => (
                          <a
                            key={idx}
                            href={`http://localhost:5000${attachment.url}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center text-xs p-2 rounded-lg transition-colors ${
                              isAdminMessage 
                                ? 'bg-blue-400 hover:bg-blue-300 text-white' 
                                : 'bg-white hover:bg-gray-50 text-gray-700 border'
                            }`}
                          >
                            <i className="ri-file-line mr-2"></i>
                            <span className="truncate">{attachment.originalName}</span>
                            <i className="ri-download-line ml-2"></i>
                          </a>
                        ))}
                      </div>
                    )}
                  
                    {/* Timestamp */}
                    <div 
                      className={`text-xs mt-2 ${
                        isAdminMessage ? 'text-blue-100' : 'text-gray-500'
                      }`}
                    >
                      {formatTime(message.timestamp)}
                      {isAdminMessage && message.readStatus === 'read' && (
                        <span className="ml-1">✓✓</span>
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

      {/* Attachment Preview */}
      {attachments.length > 0 && (
        <div className="px-4 py-2 bg-gray-50 border-t border-gray-200">
          <div className="flex flex-wrap gap-2">
            {attachments.map((file, index) => (
              <div key={index} className="flex items-center bg-white rounded-lg px-3 py-1.5 text-sm border">
                <i className="ri-file-line mr-2 text-gray-500"></i>
                <span className="truncate max-w-[120px]">{file.name}</span>
                <button 
                  onClick={() => removeAttachment(index)}
                  className="ml-2 text-red-500 hover:text-red-700"
                >
                  <i className="ri-close-line"></i>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 border-t border-gray-200">
        <form onSubmit={sendMessage} className="flex items-end space-x-2">
          <div className="flex-1">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Tapez votre message..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              rows="2"
              disabled={loading}
            />
          </div>
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            multiple
            accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
            className="hidden"
          />
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-500 hover:text-purple-600 hover:bg-gray-100 rounded-full"
            disabled={loading}
            title="Ajouter des pièces jointes"
          >
            <i className="ri-attachment-2 text-xl"></i>
          </button>
          
          <button
            type="submit"
            disabled={loading || (!newMessage.trim() && attachments.length === 0)}
            className="p-2 bg-purple-500 text-white rounded-full hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              <i className="ri-send-plane-fill text-xl"></i>
            )}
          </button>
        </form>
        
        <div className="text-xs text-gray-500 mt-2">
          Formats supportés: PDF, DOC, DOCX, TXT, JPG, PNG (max 5MB chacun)
        </div>
      </div>
    </div>
  );
};

export default ChatWidget;