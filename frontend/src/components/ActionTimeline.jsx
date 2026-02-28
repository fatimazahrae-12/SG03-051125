import React, { useState, useEffect } from 'react';
import { t } from '../i18n';

// Mock timeline data
const mockTimelineData = [
  {
    id: 1,
    action: 'Added',
    category: 'client',
    item: 'Client "ABC Company"',
    description: 'New corporate client added to the system',
    user: 'Marie Dubois',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    status: 'success',
    details: {
      clientType: 'Entreprise',
      contact: 'contact@abccompany.com',
      industry: 'Technology'
    }
  },
  {
    id: 2,
    action: 'Edited',
    category: 'order',
    item: 'Order #CMD-042',
    description: 'Updated delivery date and pricing',
    user: 'Jean Martin',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    status: 'warning',
    details: {
      oldDeliveryDate: '2024-01-15',
      newDeliveryDate: '2024-01-20',
      priceChange: '+15%'
    }
  },
  {
    id: 3,
    action: 'Deleted',
    category: 'quote',
    item: 'Quote #DV-021',
    description: 'Quote withdrawn by client',
    user: 'System',
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    status: 'error',
    details: {
      reason: 'Client budget constraints',
      value: '12,500 DH'
    }
  },
  {
    id: 4,
    action: 'Added',
    category: 'service',
    item: 'Service "Web Design Package"',
    description: 'New service template created',
    user: 'Admin User',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    status: 'success',
    details: {
      category: 'Développement Web',
      basePrice: '8,500 DH',
      duration: '2-3 weeks'
    }
  },
  {
    id: 5,
    action: 'Edited',
    category: 'client',
    item: 'Client "XYZ Corp" pricing',
    description: 'Updated pricing structure for premium services',
    user: 'Pierre Lambert',
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    status: 'warning',
    details: {
      oldPricing: 'Standard rates',
      newPricing: 'Premium tier (+25%)'
    }
  },
  {
    id: 6,
    action: 'Added',
    category: 'task',
    item: 'Monthly Report Generation',
    description: 'Automated report task scheduled',
    user: 'System',
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
    status: 'success',
    details: {
      schedule: 'Monthly, 1st of each month',
      recipients: 'Management team'
    }
  }
];

const statusColors = {
  success: 'bg-green-500',
  warning: 'bg-yellow-500',
  error: 'bg-red-500',
  info: 'bg-blue-500'
};

const statusBgColors = {
  success: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
  warning: 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
  error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
  info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
};

const categoryIcons = {
  client: 'ri-user-line',
  order: 'ri-shopping-cart-line',
  quote: 'ri-file-text-line',
  service: 'ri-apps-line',
  task: 'ri-task-line',
  system: 'ri-settings-3-line'
};

function ActionTimeline({ timeline: externalTimeline = [] }) {
  const [timeline, setTimeline] = useState(
    externalTimeline && externalTimeline.length ? externalTimeline : mockTimelineData
  );

  // Sync when parent provides external timeline data
  useEffect(() => {
    if (externalTimeline && externalTimeline.length) setTimeline(externalTimeline);
  }, [externalTimeline]);
  const [filter, setFilter] = useState('all');
  const [dateRange, setDateRange] = useState('7days');
  const [showDetails, setShowDetails] = useState({});

  // Filter timeline based on category and date range
  const filteredTimeline = timeline
    .filter(item => {
      if (filter !== 'all' && item.category !== filter) return false;
      
      const now = new Date();
      const itemDate = new Date(item.timestamp);
      const diffDays = (now - itemDate) / (1000 * 60 * 60 * 24);
      
      switch (dateRange) {
        case 'today': return diffDays < 1;
        case '7days': return diffDays <= 7;
        case '30days': return diffDays <= 30;
        case 'all': return true;
        default: return true;
      }
    })
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  const toggleDetails = (id) => {
    setShowDetails(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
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

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get timeline statistics
  const getStats = () => {
    const stats = {
      total: timeline.length,
      byStatus: {},
      byCategory: {},
      recent: timeline.filter(item => {
        const diffHours = (new Date() - new Date(item.timestamp)) / (1000 * 60 * 60);
        return diffHours <= 24;
      }).length
    };

    timeline.forEach(item => {
      stats.byStatus[item.status] = (stats.byStatus[item.status] || 0) + 1;
      stats.byCategory[item.category] = (stats.byCategory[item.category] || 0) + 1;
    });

    return stats;
  };

  const stats = getStats();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-navy dark:text-white">{t('actionHistory.title')}</h2>
            <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mt-1">
              {t('actionHistory.title')}
            </p>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-2 py-1 sm:px-3 sm:py-1.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs sm:text-sm"
            >
              <option value="today">{t('actionHistory.dateRange.today')}</option>
              <option value="7days">{t('actionHistory.dateRange.7days')}</option>
              <option value="30days">{t('actionHistory.dateRange.30days')}</option>
              <option value="all">{t('actionHistory.dateRange.all')}</option>
            </select>
            
            <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {t('actionHistory.recentActions', { count: stats.recent })}
            </div>
          </div>
        </div>
        
        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          {Object.entries(stats.byStatus).map(([status, count]) => (
            <div key={status} className="text-center p-2 rounded-lg bg-gray-50 dark:bg-gray-700">
              <div className={`w-3 h-3 rounded-full mx-auto mb-1 ${statusColors[status]}`}></div>
              <div className="text-sm font-medium text-gray-900 dark:text-white">{count}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">{t(`status.${status}`) || status}</div>
            </div>
          ))}
        </div>
        
        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-1 sm:gap-2 mt-4">
          {['all', 'client', 'order', 'quote', 'service', 'task'].map((category) => {
            const count = category === 'all' 
              ? filteredTimeline.length 
              : filteredTimeline.filter(item => item.category === category).length;
            
            return (
              <button
                key={category}
                onClick={() => setFilter(category)}
                className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium capitalize transition-all flex items-center gap-1 sm:gap-2 ${
                  filter === category
                    ? 'bg-purple-main text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                <i className={`${categoryIcons[category] || 'ri-time-line'} text-xs sm:text-sm`}></i>
                <span className="truncate">{category === 'all' ? 'Tout' : category}</span>
                {count > 0 && (
                  <span className={`text-xs px-1 py-0.5 sm:px-1.5 sm:py-0.5 rounded-full ${
                    filter === category ? 'bg-white/20 text-white' : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Timeline connector line */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700"></div>
        
        <div className="max-h-96 overflow-y-auto">
          {filteredTimeline.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-4xl mb-3">🕒</div>
              <p className="text-gray-500 dark:text-gray-400">No actions found for selected period</p>
            </div>
          ) : (
            filteredTimeline.map((item, index) => {
              const bgClass = statusBgColors[item.status];
              const isFirst = index === 0;
              const isLast = index === filteredTimeline.length - 1;
              
              return (
                <div key={item.id} className="relative pl-16 pr-4 py-4 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                  {/* Timeline dot */}
                  <div className={`absolute left-6 w-4 h-4 rounded-full ${statusColors[item.status]} border-2 border-white dark:border-gray-800`}></div>
                  
                  {/* Action Card */}
                  <div className={`p-4 rounded-lg border ${bgClass}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[item.status].replace('bg-', 'bg-').replace('-500', '-100')} text-gray-800`}>
                            {item.action}
                          </span>
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {item.item}
                          </h3>
                        </div>
                        
                        <p className="text-gray-700 dark:text-gray-300 text-sm mb-2">
                          {item.description}
                        </p>
                        
                        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mb-2">
                          <span className="flex items-center gap-1">
                            <i className="ri-user-line"></i>
                            {item.user}
                          </span>
                          <span className="flex items-center gap-1">
                            <i className={`${categoryIcons[item.category] || 'ri-category-line'}`}></i>
                            {item.category}
                          </span>
                          <span title={formatDate(item.timestamp)}>
                            {formatTimeAgo(item.timestamp)}
                          </span>
                        </div>
                        
                        {/* Details Toggle */}
                        {item.details && (
                          <button
                            onClick={() => toggleDetails(item.id)}
                            className="text-sm text-purple-main hover:text-purple-dark font-medium flex items-center gap-1"
                          >
                            {showDetails[item.id] ? 'Hide' : 'Show'} details
                            <i className={`ri-arrow-down-s-line transition-transform ${showDetails[item.id] ? 'rotate-180' : ''}`}></i>
                          </button>
                        )}
                      </div>
                    </div>
                    
                    {/* Details Panel */}
                    {showDetails[item.id] && item.details && (
                      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-600">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                          {Object.entries(item.details).map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-400 capitalize">
                                {key.replace(/([A-Z])/g, ' $1').trim()}:
                              </span>
                              <span className="font-medium text-gray-900 dark:text-white">
                                {value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Affichage de {filteredTimeline.length} sur {timeline.length} actions
        </div>
        <button className="text-sm text-purple-main hover:text-purple-dark font-medium">
          Export Timeline
        </button>
      </div>
    </div>
  );
}

export default ActionTimeline;