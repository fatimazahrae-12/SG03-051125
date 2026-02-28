import React, { useState, useEffect } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { authFetch } from '../utils/authFetch';

const UnifiedNotificationCenter = ({ onClose, onOpenChatWithUser }) => {
  const { user, logout } = useAuth();
  const { chatNotifications, markChatAsRead } = useNotifications();
  const [taskNotifications, setTaskNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'unread', 'chat', 'tasks'

  // Fetch task notifications for members
  useEffect(() => {
    const fetchTaskNotifications = async () => {
      if (user?.role === 'membre') {
        try {
          const response = await authFetch(
            `http://localhost:5000/api/membres/${user.memberId}`,
            {},
            logout
          );
          
          if (response && response.ok) {
            const data = await response.json();
            const unreadTasks = data.assignedServices?.filter(service => service.isUnread) || [];
            
            const formattedTasks = unreadTasks.map(task => ({
              id: `task-${task.assignId}`,
              type: 'task',
              title: `Nouvelle tâche : ${task.serviceName}`,
              message: `Vous avez une nouvelle tâche assignée dans la commande ${task.commandeId}`,
              timestamp: new Date(task.commandeDate),
              assignId: task.assignId,
              priority: 'medium'
            }));
            
            setTaskNotifications(formattedTasks);
          }
        } catch (error) {
          console.error('Error fetching task notifications:', error);
        }
      } else if (user?.role === 'admin') {
        // Simulate admin task notifications
        setTaskNotifications([
          {
            id: 'task-1',
            type: 'task', 
            title: 'Nouvelle commande reçue',
            message: 'Une nouvelle commande a été créée et attend d\'être traitée',
            timestamp: new Date(),
            priority: 'high'
          },
          {
            id: 'task-2',
            type: 'task',
            title: 'Tâche bloquée',
            message: 'Une tâche a été marquée comme bloquée et nécessite votre attention',
            timestamp: new Date(Date.now() - 3600000), // 1 hour ago
            priority: 'high'
          }
        ]);
      }
    };

    fetchTaskNotifications();
  }, [user, logout]);

  // Combine all notifications
  const allNotifications = [
    ...chatNotifications.map(notif => ({
      ...notif,
      type: 'chat',
      title: `${notif.senderName} vous a envoyé un message`,
      message: notif.content,
      timestamp: new Date(notif.timestamp)
    })),
    ...taskNotifications
  ].sort((a, b) => b.timestamp - a.timestamp);

  // Filter notifications based on active tab
  const filteredNotifications = allNotifications.filter(notif => {
    if (activeTab === 'unread') {
      return notif.type === 'chat' || notif.type === 'task';
    }
    if (activeTab === 'chat') {
      return notif.type === 'chat';
    }
    if (activeTab === 'tasks') {
      return notif.type === 'task';
    }
    return true; // 'all' tab
  });

  const unreadCount = allNotifications.length;

  const handleNotificationClick = (notification) => {
    if (notification.type === 'chat') {
      // Open chat with the sender
      onOpenChatWithUser({
        id: notification.senderId,
        name: notification.senderName,
        type: notification.sender.type || 'membre'
      });
      onClose();
    } else if (notification.type === 'task' && user?.role === 'membre') {
      // Mark task as read
      markTaskAsRead(notification.assignId);
    }
  };

  const markTaskAsRead = async (assignId) => {
    if (user?.role === 'membre') {
      try {
        await authFetch(
          `http://localhost:5000/api/assignation/${assignId}/mark-read/${user.memberId}`,
          { method: 'PATCH' },
          logout
        );
        
        // Remove from task notifications
        setTaskNotifications(prev => 
          prev.filter(notif => notif.assignId !== assignId)
        );
      } catch (error) {
        console.error('Error marking task as read:', error);
      }
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'border-l-4 border-red-500';
      case 'medium': return 'border-l-4 border-yellow-500';
      default: return 'border-l-4 border-blue-500';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'chat': return 'ri-message-3-line text-blue-500';
      case 'task': return 'ri-task-line text-green-500';
      default: return 'ri-notification-line text-gray-500';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[80vh] flex flex-col border border-primary/10">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-primary/10">
          <h3 className="text-xl font-semibold text-navy">Notifications</h3>
          <div className="flex items-center space-x-2">
            {chatNotifications.length > 0 && (
              <button
                onClick={() => {
                  chatNotifications.forEach(notif => {
                    markChatAsRead(notif.conversationId);
                  });
                }}
                className="text-sm text-red-600 hover:underline px-3 py-1 rounded hover:bg-red-50"
              >
                Effacer tous les chats
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 bg-gray-100 hover:bg-red-100 rounded-lg flex items-center justify-center transition-colors"
              aria-label="Fermer les notifications"
            >
              <i className="ri-close-line text-xl text-red-500"></i>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-primary/10">
          <button
            className={`flex-1 py-3 px-4 text-center font-medium ${
              activeTab === 'all' 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-gray-500 hover:text-primary'
            }`}
            onClick={() => setActiveTab('all')}
          >
            Toutes ({allNotifications.length})
          </button>
          <button
            className={`flex-1 py-3 px-4 text-center font-medium ${
              activeTab === 'unread' 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-gray-500 hover:text-primary'
            }`}
            onClick={() => setActiveTab('unread')}
          >
            Non lues ({unreadCount})
          </button>
          <button
            className={`flex-1 py-3 px-4 text-center font-medium ${
              activeTab === 'chat' 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-gray-500 hover:text-primary'
            }`}
            onClick={() => setActiveTab('chat')}
          >
            Messages ({chatNotifications.length})
          </button>
          <button
            className={`flex-1 py-3 px-4 text-center font-medium ${
              activeTab === 'tasks' 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-gray-500 hover:text-primary'
            }`}
            onClick={() => setActiveTab('tasks')}
          >
            Tâches ({taskNotifications.length})
          </button>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-inbox-line text-2xl text-gray-400"></i>
              </div>
              <p className="text-gray-500">
                {activeTab === 'chat' ? 'Aucun message' : 
                 activeTab === 'tasks' ? 'Aucune tâche' : 
                 'Aucune notification'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={`p-4 rounded-lg border-l bg-gray-50 cursor-pointer hover:bg-blue-50 transition-colors ${
                    getPriorityColor(notification.priority || 'medium')
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                        <i className={`${getTypeIcon(notification.type)} text-lg`}></i>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-navy">{notification.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {notification.timestamp.toLocaleString('fr-FR')}
                        </p>
                      </div>
                    </div>
                    {notification.type === 'chat' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markChatAsRead(notification.conversationId);
                        }}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Marquer comme lu
                      </button>
                    )}
                    {notification.type === 'task' && user?.role === 'membre' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markTaskAsRead(notification.assignId);
                        }}
                        className="text-xs text-green-600 hover:underline"
                      >
                        Marquer comme lu
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-primary/10 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full py-2 px-4 bg-primary text-white rounded-lg hover:bg-secondary transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

export default UnifiedNotificationCenter;