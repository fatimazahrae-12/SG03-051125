import React, { useState, useEffect } from 'react';
import { t } from '../i18n';

// Mock alert data with different types and priorities
const mockAlerts = [
  {
    id: 1,
    type: 'critical',
    category: 'order',
    title: 'Order Overdue',
    message: 'Order #CMD-045 is overdue by 2 days',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    priority: 'high',
    actions: ['Mark as Read', 'Escalate', 'Snooze 1h'],
    read: false
  },
  {
    id: 2,
    type: 'warning',
    category: 'client',
    title: 'Payment Reminder',
    message: 'Client "TechCorp" payment is due in 3 days',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    priority: 'medium',
    actions: ['Send Reminder', 'View Client', 'Mark as Handled'],
    read: false
  },
  {
    id: 3,
    type: 'info',
    category: 'system',
    title: 'New Client Added',
    message: 'New client "ABC Company" has been added to the system',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    priority: 'low',
    actions: ['View Client', 'Add to Favorites', 'Dismiss'],
    read: false
  },
  {
    id: 4,
    type: 'insight',
    category: 'analytics',
    title: 'Performance Insight',
    message: '15% increase in design requests this week',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    priority: 'medium',
    actions: ['View Details', 'Share Report', 'Dismiss'],
    read: false
  },
  {
    id: 5,
    type: 'success',
    category: 'task',
    title: 'Task Completed',
    message: 'Monthly report generation completed successfully',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    priority: 'low',
    actions: ['View Report', 'Download', 'Dismiss'],
    read: true
  }
];

const alertTypes = {
  critical: { icon: '⚠️', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
  warning: { icon: '⚠️', color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' },
  info: { icon: 'ℹ️', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
  insight: { icon: '📊', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
  success: { icon: '✅', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' }
};

const priorityLevels = {
  high: 'bg-red-100 text-red-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-green-100 text-green-800'
};

function SmartAlerts({ alerts: externalAlerts = [] }) {
  const [alerts, setAlerts] = useState(externalAlerts && externalAlerts.length ? externalAlerts : mockAlerts);
  // Keep internal alerts in sync when parent provides external alerts
  useEffect(() => {
    if (externalAlerts && externalAlerts.length) setAlerts(externalAlerts);
  }, [externalAlerts]);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('timestamp');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  // Filter and sort alerts
  const filteredAlerts = alerts
    .filter(alert => {
      if (filter !== 'all' && alert.type !== filter) return false;
      if (showUnreadOnly && alert.read) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'timestamp') {
        return new Date(b.timestamp) - new Date(a.timestamp);
      } else if (sortBy === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return 0;
    });

  const unreadCount = alerts.filter(alert => !alert.read).length;

  const markAsRead = (id) => {
    setAlerts(alerts.map(alert => 
      alert.id === id ? { ...alert, read: true } : alert
    ));
  };

  const dismissAlert = (id) => {
    setAlerts(alerts.filter(alert => alert.id !== id));
  };

  const snoozeAlert = (id, duration) => {
    // In a real app, this would update the alert's snooze time
    console.log(`Snoozing alert ${id} for ${duration}`);
    markAsRead(id);
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return date.toLocaleDateString();
  };

  const getCategoryIcon = (category) => {
    const icons = {
      order: 'ri-shopping-cart-line',
      client: 'ri-user-line',
      system: 'ri-settings-3-line',
      analytics: 'ri-bar-chart-line',
      task: 'ri-task-line'
    };
    return icons[category] || 'ri-notification-3-line';
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-navy dark:text-white">{t('alerts.title')}</h2>
            <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mt-1">
              {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!' }
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowUnreadOnly(!showUnreadOnly)}
              className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                showUnreadOnly
                  ? 'bg-purple-main text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Non lues uniquement
            </button>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2 py-1 sm:px-3 sm:py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs sm:text-sm"
            >
              <option value="timestamp">Trier par date</option>
              <option value="priority">Trier par priorité</option>
            </select>
          </div>
        </div>
        
        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-1 sm:gap-2 mt-4">
                {['all', 'critical', 'warning', 'info', 'insight', 'success'].map((type) => {
            const count = type === 'all' 
              ? alerts.length 
              : alerts.filter(a => a.type === type).length;
            
            return (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium capitalize transition-all flex items-center gap-1 sm:gap-2 ${
                  filter === type
                    ? 'bg-purple-main text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {type !== 'all' && alertTypes[type].icon}
                <span className="truncate">{type === 'all' ? t('common.all') : type}</span>
                {count > 0 && (
                  <span className={`text-xs px-1 py-0.5 sm:px-1.5 sm:py-0.5 rounded-full ${
                    filter === type ? 'bg-white/20 text-white' : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Alerts List */}
      <div className="max-h-96 overflow-y-auto">
        {filteredAlerts.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-gray-500 dark:text-gray-400">
              {showUnreadOnly ? 'Aucune alerte non lue' : 'Aucune alerte trouvée'}
            </p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const alertStyle = alertTypes[alert.type];
            const priorityStyle = priorityLevels[alert.priority];
            
            return (
              <div
                key={alert.id}
                className={`p-4 border-b border-gray-100 dark:border-gray-700 last:border-b-0 transition-all hover:bg-gray-50 dark:hover:bg-gray-750 ${
                  !alert.read ? 'bg-blue-50/50 dark:bg-blue-900/20' : ''
                }`}
              >
                <div className="flex gap-4">
                  {/* Alert Icon */}
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full ${alertStyle.bg} ${alertStyle.border} flex items-center justify-center`}>
                    <span className="text-lg">{alertStyle.icon}</span>
                  </div>
                  
                  {/* Alert Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className={`font-semibold text-gray-900 dark:text-white ${alert.read ? 'opacity-75' : ''}`}>
                            {alert.title}
                          </h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${priorityStyle}`}>
                            {alert.priority}
                          </span>
                          {!alert.read && (
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          )}
                        </div>
                        <p className={`text-gray-700 dark:text-gray-300 text-sm mb-2 ${alert.read ? 'opacity-75' : ''}`}>
                          {alert.message}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <i className={`${getCategoryIcon(alert.category)} text-sm`}></i>
                            {alert.category.charAt(0).toUpperCase() + alert.category.slice(1)}
                          </span>
                          <span>{formatTimeAgo(alert.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2 mt-3">
                      {alert.actions.map((action) => (
                        <button
                          key={action}
                          onClick={() => {
                            if (action === 'Mark as Read') markAsRead(alert.id);
                            else if (action === 'Dismiss') dismissAlert(alert.id);
                            else if (action.startsWith('Snooze')) {
                              const duration = action.split(' ')[1];
                              snoozeAlert(alert.id, duration);
                            }
                          }}
                          className="px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                        >
                          {action}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      {alerts.length > 0 && (
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <button
            onClick={() => setAlerts(alerts.map(alert => ({ ...alert, read: true })))}
            className="text-sm text-purple-main hover:text-purple-dark font-medium"
          >
            Marquer tout comme lu
          </button>
          <button className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">
            Voir toutes les notifications
          </button>
        </div>
      )}
    </div>
  );
}

export default SmartAlerts;