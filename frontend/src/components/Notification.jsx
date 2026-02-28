import NotificationContent from "./NotificationContent";
import { formatCommandeDate } from "../utils";

function Notification({ onClose, newAssignations, chatNotifications, onMarkOneAsRead, onMarkChatAsRead, onClearAllChatNotifications }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 relative border border-primary/10">
        <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-navy ">Notifications</h3>
        <button
          onClick={onClose}
          aria-label="Fermer les notifications"
        >
          <div className="w-8 h-8 bg-gray-100 hover:bg-red-100 rounded-lg flex items-center justify-center transition-colors">
            <i className="ri-close-line text-xl text-red-500"></i>
          </div>
        </button>

        
        </div>

        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
          {newAssignations.length === 0 && chatNotifications.length === 0 ? (
            <p className="text-sm text-gray-500">Aucune nouvelle notification.</p>
          ) : (
            <>
              {/* Task Notifications */}
              {newAssignations.map((assign) => (
                <NotificationContent
                  key={`task-${assign.assignId}`}
                  message={`Nouvelle tâche : ${assign.serviceName}`}
                  time={formatCommandeDate(assign.commandeDate)}
                  onMarkAsRead={()=>onMarkOneAsRead(assign.assignId)}
                />
              ))}
              
              {/* Chat Notifications */}
              {chatNotifications.length > 0 && (
                <div className="mb-2">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-700">Messages de chat</h4>
                    <button
                      onClick={onClearAllChatNotifications}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Tout effacer
                    </button>
                  </div>
                  {chatNotifications.map((notification) => (
                    <div 
                      key={`chat-${notification.id}`} 
                      className="p-3 bg-blue-50 rounded-lg border border-blue-100 mb-2"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-blue-800">
                            Nouveau message de {notification.senderName}
                          </p>
                          <p className="text-xs text-blue-600 mt-1 truncate">
                            {notification.content}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(notification.timestamp).toLocaleTimeString('fr-FR', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                        <button
                          onClick={() => onMarkChatAsRead(notification.conversationId)}
                          className="text-xs text-blue-600 hover:underline ml-2 whitespace-nowrap"
                        >
                          Marquer comme lu
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Notification;
