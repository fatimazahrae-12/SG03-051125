import { useState, useEffect } from 'react';
import { authFetch } from '../utils';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

function NotificationCenter({ onClose }) {
  const { user, logout } = useAuth();
  const { chatNotifications, markChatAsRead } = useNotifications();
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('unread');

  // Fetch notifications based on user role
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        let url = '';
        
        if (user?.role === 'membre') {
          // Fetch member-specific notifications
          const membreResponse = await authFetch(`http://localhost:5000/api/membres/${user.memberId}`, {}, logout);
          if (membreResponse && membreResponse.ok) {
            const membreData = await membreResponse.json();
            const unreadNotifications = membreData.assignedServices?.filter(service => service.isUnread) || [];
            
            setNotifications(unreadNotifications.map(notification => ({
              id: notification.assignId,
              title: `Nouvelle tâche: ${notification.serviceName}`,
              message: `Vous avez une nouvelle tâche assignée dans la commande ${notification.commandeId}`,
              timestamp: new Date(notification.commandeDate).toLocaleString('fr-FR'),
              type: 'task',
              isRead: !notification.isUnread,
              priority: 'medium'
            })));
          }
        } else if (user?.role === 'admin') {
          // For now, just simulate admin notifications
          setNotifications([
            {
              id: 1,
              title: 'Nouvelle commande reçue',
              message: 'Une nouvelle commande a été créée et attend d\'être traitée',
              timestamp: new Date().toLocaleString('fr-FR'),
              type: 'order',
              isRead: false,
              priority: 'high'
            },
            {
              id: 2,
              title: 'Tâche bloquée',
              message: 'Une tâche a été marquée comme bloquée et nécessite votre attention',
              timestamp: new Date().toLocaleString('fr-FR'),
              type: 'alert',
              isRead: false,
              priority: 'high'
            }
          ]);
        }
      } catch (error) {
        console.error('Erreur lors de la récupération des notifications:', error);
      }
    };

    fetchNotifications();
  }, [user, logout]);

  const markAsRead = async (notificationId) => {
    if (user?.role === 'membre') {
      try {
        await authFetch(`http://localhost:5000/api/assignation/${notificationId}/mark-read/${user.memberId}`, {
          method: "PATCH",
        }, logout);
        
        setNotifications(prev => 
          prev.map(notif => 
            notif.id === notificationId ? { ...notif, isRead: true } : notif
          )
        );
      } catch (error) {
        console.error('Erreur lors de la mise à jour de la notification:', error);
      }
    }
  };

  const filteredNotifications = activeTab === 'unread' 
    ? notifications.filter(n => !n.isRead)
    : notifications;

  const getNotificationIcon = (type) => {
    switch(type) {
      case 'task':
        return 'ri-task-line text-blue-500';
      case 'order':
        return 'ri-file-text-line text-green-500';
      case 'alert':
        return 'ri-error-warning-line text-red-500';
      default:
        return 'ri-notification-line text-gray-500';
    }
  };

  const getPriorityClass = (priority) => {
    switch(priority) {
      case 'high':
        return 'border-l-4 border-red-500';
      case 'medium':
        return 'border-l-4 border-yellow-500';
      default:
        return 'border-l-4 border-blue-500';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[80vh] flex flex-col border border-primary/10">
        <div className="flex items-center justify-between p-6 border-b border-primary/10">
          <h3 className="text-xl font-semibold text-navy">Centre de Notifications</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 bg-gray-100 hover:bg-red-100 rounded-lg flex items-center justify-center transition-colors"
            aria-label="Fermer les notifications"
          >
            <i className="ri-close-line text-xl text-red-500"></i>
          </button>
        </div>

        <div className="flex border-b border-primary/10">
          <button
            className={`flex-1 py-3 px-4 text-center font-medium ${
              activeTab === 'unread' 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-gray-500 hover:text-primary'
            }`}
            onClick={() => setActiveTab('unread')}
          >
            Non lues ({notifications.filter(n => !n.isRead).length})
          </button>
          <button
            className={`flex-1 py-3 px-4 text-center font-medium ${
              activeTab === 'all' 
                ? 'text-primary border-b-2 border-primary' 
                : 'text-gray-500 hover:text-primary'
            }`}
            onClick={() => setActiveTab('all')}
          >
            Toutes ({notifications.length})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-inbox-line text-2xl text-gray-400"></i>
              </div>
              <p className="text-gray-500">Aucune notification</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 rounded-lg border-l bg-gray-50 ${getPriorityClass(notification.priority)} ${
                    notification.isRead ? 'opacity-70' : 'bg-blue-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm">
                        <i className={`${getNotificationIcon(notification.type)} text-lg`}></i>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-navy">{notification.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-500 mt-2">{notification.timestamp}</p>
                      </div>
                    </div>
                    {!notification.isRead && user?.role === 'membre' && (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="text-xs text-blue-600 hover:underline ml-2"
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
}

export default NotificationCenter;