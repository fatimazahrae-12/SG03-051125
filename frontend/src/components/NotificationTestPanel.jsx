import React from 'react';
import { useNotifications } from '../context/NotificationContext';

const NotificationTestPanel = () => {
  const { chatNotifications, unreadChatCount, markChatAsRead } = useNotifications();

  return (
    <div className="p-4 bg-gray-50 rounded-lg mt-4">
      <h3 className="font-semibold text-gray-800 mb-3">🔍 Panneau de Test des Notifications</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-3 rounded-lg shadow-sm">
          <h4 className="font-medium text-gray-700">Compteur Global</h4>
          <p className="text-2xl font-bold text-blue-600">{unreadChatCount}</p>
          <p className="text-sm text-gray-500">Messages non lus</p>
        </div>
        
        <div className="bg-white p-3 rounded-lg shadow-sm">
          <h4 className="font-medium text-gray-700">Notifications Actives</h4>
          <p className="text-2xl font-bold text-green-600">{chatNotifications.length}</p>
          <p className="text-sm text-gray-500">Dans le centre</p>
        </div>
        
        <div className="bg-white p-3 rounded-lg shadow-sm">
          <h4 className="font-medium text-gray-700">Statut</h4>
          <p className="text-lg font-semibold text-purple-600">
            {unreadChatCount > 0 ? '🟢 Actif' : '⚪ Inactif'}
          </p>
          <p className="text-sm text-gray-500">Système de notifications</p>
        </div>
      </div>
      
      {chatNotifications.length > 0 && (
        <div className="mt-4">
          <h4 className="font-medium text-gray-700 mb-2">Notifications Récentes:</h4>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {chatNotifications.slice(0, 3).map((notif) => (
              <div key={notif.id} className="bg-white p-2 rounded border text-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="font-medium text-blue-600">{notif.senderName}:</span>
                    <span className="text-gray-600 ml-2">{notif.content}</span>
                  </div>
                  <button
                    onClick={() => markChatAsRead(notif.conversationId)}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Marquer lu
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationTestPanel;