import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { t } from '../i18n';

// Mock user activity data
const mockUserActivity = {
  recentClients: ['Marie Dubois', 'TechCorp', 'ABC Company', 'XYZ Solutions'],
  recentOrders: ['CMD-042', 'CMD-043', 'CMD-044'],
  recentServices: ['Web Design', 'Marketing Campaign', 'Brand Identity'],
  lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
  totalTasksCompleted: 24,
  pendingTasks: 8
};

// Mock recommendations based on user activity
const mockRecommendations = [
  {
    id: 1,
    type: 'client',
    title: 'Follow up with client',
    description: 'Last contact with Marie Dubois was 3 days ago',
    client: 'Marie Dubois',
    action: 'Schedule Call',
    priority: 'high',
    confidence: 92,
    reason: 'Regular follow-up needed based on project timeline'
  },
  {
    id: 2,
    type: 'order',
    title: 'Review pending quote',
    description: 'Quote #DV-023 created today needs your attention',
    quoteId: 'DV-023',
    action: 'Review Details',
    priority: 'medium',
    confidence: 85,
    reason: 'High-value quote requiring approval'
  },
  {
    id: 3,
    type: 'report',
    title: 'Create monthly report',
    description: 'Monthly performance report is due this week',
    action: 'Generate Report',
    priority: 'medium',
    confidence: 78,
    reason: 'Scheduled reporting requirement'
  },
  {
    id: 4,
    type: 'service',
    title: 'Check service performance',
    description: 'Web Design service showing 15% increase in requests',
    service: 'Web Design',
    action: 'View Analytics',
    priority: 'low',
    confidence: 72,
    reason: 'Performance insights available'
  },
  {
    id: 5,
    type: 'team',
    title: 'Team meeting reminder',
    description: 'Weekly team sync scheduled for tomorrow',
    action: 'Add to Calendar',
    priority: 'low',
    confidence: 65,
    reason: 'Recurring team meeting'
  }
];

const priorityStyles = {
  high: 'bg-red-100 text-red-800 border-red-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  low: 'bg-green-100 text-green-800 border-green-200'
};

const typeIcons = {
  client: 'ri-user-line',
  order: 'ri-shopping-cart-line',
  report: 'ri-file-chart-line',
  service: 'ri-apps-line',
  team: 'ri-team-line'
};

function UserRecommendations({ recommendations: externalRecommendations = [], stats: externalStats = {} }) {
  const { user } = useAuth();
  const [recommendations, setRecommendations] = useState(
    externalRecommendations && externalRecommendations.length ? externalRecommendations : mockRecommendations
  );

  useEffect(() => {
    if (externalRecommendations && externalRecommendations.length) setRecommendations(externalRecommendations);
  }, [externalRecommendations]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [showDismissed, setShowDismissed] = useState(false);
  const [dismissedIds, setDismissedIds] = useState([]);

  // Filter recommendations based on user preferences
  const filteredRecommendations = recommendations
    .filter(rec => {
      if (activeFilter !== 'all' && rec.type !== activeFilter) return false;
      if (!showDismissed && dismissedIds.includes(rec.id)) return false;
      return true;
    })
    .sort((a, b) => {
      // Sort by priority (high > medium > low) then by confidence
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return b.confidence - a.confidence;
    });

  const dismissRecommendation = (id) => {
    setDismissedIds([...dismissedIds, id]);
  };

  const snoozeRecommendation = (id, hours) => {
    // In a real implementation, this would update the recommendation's snooze time
    console.log(`Snoozing recommendation ${id} for ${hours} hours`);
    dismissRecommendation(id);
  };

  const executeRecommendation = (id, action) => {
    // In a real implementation, this would execute the recommended action
    console.log(`Executing ${action} for recommendation ${id}`);
    dismissRecommendation(id);
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high': return '🔥';
      case 'medium': return '⚠️';
      case 'low': return 'ℹ️';
      default: return '📌';
    }
  };

  const getUserStats = () => {
    const totalRecs = recommendations.length;
    const activeRecs = filteredRecommendations.length;
    const highPriority = filteredRecommendations.filter(r => r.priority === 'high').length;
    
    return { totalRecs, activeRecs, highPriority };
  };

  const stats = getUserStats();
  // merge external stats with fallbacks
  const mergedStats = {
    totalRecs: externalStats.totalRecs ?? recommendations.length,
    activeRecs: externalStats.activeRecs ?? filteredRecommendations.length,
    highPriority: externalStats.highPriority ?? filteredRecommendations.filter(r => r.priority === 'high').length,
    recentClients: externalStats.recentClients ?? mockUserActivity.recentClients.length,
    pendingTasks: externalStats.pendingTasks ?? mockUserActivity.pendingTasks,
    totalTasksCompleted: externalStats.totalTasksCompleted ?? mockUserActivity.totalTasksCompleted,
    lastLoginHours: externalStats.lastLoginHours ?? Math.floor((new Date() - mockUserActivity.lastLogin) / (1000 * 60 * 60))
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-navy dark:text-white">{t('recommendations.title')}</h2>
            <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm mt-1">
              {t('recommendations.basedOnActivity')}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                {mergedStats.highPriority} {t('recommendations.urgentLabel')}
              </span>
              <span className="text-gray-500 dark:text-gray-400">
                {t('recommendations.ofRecommendations', { total: mergedStats.totalRecs })}
              </span>
            </div>
            
            <button
              onClick={() => setShowDismissed(!showDismissed)}
              className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                showDismissed
                  ? 'bg-purple-main text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              Show Dismissed
            </button>
          </div>
        </div>
        
        {/* User Activity Summary */}
            <div className="mt-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-purple-main">{mergedStats.recentClients}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Clients récents</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-main">{mergedStats.pendingTasks}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Tâches en attente</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-main">{mergedStats.totalTasksCompleted}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Tâches terminées</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-main">
                {mergedStats.lastLoginHours}h
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Depuis la dernière connexion</div>
            </div>
          </div>
        </div>
        
        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-1 sm:gap-2 mt-4">
          {['all', 'client', 'order', 'report', 'service', 'team'].map((type) => {
            const count = type === 'all' 
              ? filteredRecommendations.length 
              : filteredRecommendations.filter(r => r.type === type).length;
            
            return (
              <button
                key={type}
                onClick={() => setActiveFilter(type)}
                className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs sm:text-sm font-medium capitalize transition-all flex items-center gap-1 sm:gap-2 ${
                  activeFilter === type
                    ? 'bg-purple-main text-white shadow-md'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {type !== 'all' && <i className={`${typeIcons[type]} text-xs sm:text-sm`}></i>}
                <span className="truncate">{type === 'all' ? 'All' : type}</span>
                {count > 0 && (
                  <span className={`text-xs px-1 py-0.5 sm:px-1.5 sm:py-0.5 rounded-full ${
                    activeFilter === type ? 'bg-white/20 text-white' : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Recommendations List */}
      <div className="max-h-96 overflow-y-auto">
        {filteredRecommendations.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-4xl mb-3">🎉</div>
            <p className="text-gray-500 dark:text-gray-400">
              {showDismissed ? 'Aucune recommandation ignorée' : 'Aucune recommandation active'}
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
              Bon travail, vous êtes à jour avec vos tâches!
            </p>
          </div>
        ) : (
          filteredRecommendations.map((rec) => {
            const priorityStyle = priorityStyles[rec.priority];
            
            return (
              <div
                key={rec.id}
                className="p-4 border-b border-gray-100 dark:border-gray-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
              >
                <div className="flex gap-4">
                  {/* Recommendation Icon */}
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-purple-main to-purple-dark rounded-xl flex items-center justify-center">
                    <i className={`${typeIcons[rec.type]} text-white text-xl`}></i>
                  </div>
                  
                  {/* Recommendation Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {rec.title}
                          </h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${priorityStyle}`}>
                            {getPriorityIcon(rec.priority)} {rec.priority}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {rec.confidence}% confidence
                          </span>
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 text-sm mb-2">
                          {rec.description}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {rec.reason}
                        </p>
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2 mt-3">
                      <button
                        onClick={() => executeRecommendation(rec.id, rec.action)}
                        className="px-3 py-1.5 bg-gradient-to-r from-purple-main to-purple-dark text-white text-sm rounded-lg hover:from-purple-dark hover:to-purple-dark transition-all shadow-sm"
                      >
                        {rec.action}
                      </button>
                      
                      <button
                        onClick={() => snoozeRecommendation(rec.id, 24)}
                        className="px-3 py-1.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                      >
                        Snooze 24h
                      </button>
                      
                      <button
                        onClick={() => dismissRecommendation(rec.id)}
                        className="px-3 py-1.5 text-gray-500 dark:text-gray-400 text-sm hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Les recommandations se mettent à jour automatiquement selon votre activité
        </div>
        <button className="text-sm text-purple-main hover:text-purple-dark font-medium">
          Actualiser les recommandations
        </button>
      </div>
    </div>
  );
}

export default UserRecommendations;