import { useState, useEffect } from 'react';
import { authFetch } from '../utils';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function TeamTaskOverview() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMembersWithTasks = async () => {
      try {
        const response = await authFetch('http://localhost:5000/api/membres', {}, logout);
        if (response && response.ok) {
          const membersData = await response.json();

          // For each member, fetch their tasks
          const membersWithTasks = await Promise.all(membersData.map(async (member) => {
            const memberResponse = await authFetch(`http://localhost:5000/api/membres/${member._id}`, {}, logout);
            if (memberResponse && memberResponse.ok) {
              const memberDetails = await memberResponse.json();
              return {
                ...member,
                assignedServices: memberDetails.assignedServices || [],
                stats: calculateStats(memberDetails.assignedServices || [])
              };
            }
            return {
              ...member,
              assignedServices: [],
              stats: { total: 0, pending: 0, inProgress: 0, completed: 0, blocked: 0 }
            };
          }));

          setMembers(membersWithTasks);
        }
      } catch (error) {
        console.error('Error fetching members:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMembersWithTasks();
  }, [logout]);

  const calculateStats = (assignedServices) => {
    const stats = {
      total: assignedServices.length,
      pending: 0,
      inProgress: 0,
      completed: 0,
      blocked: 0
    };

    assignedServices.forEach(service => {
      switch(service.status) {
        case 'En attente':
          stats.pending++;
          break;
        case 'En cours':
          stats.inProgress++;
          break;
        case 'Terminé':
          stats.completed++;
          break;
        case 'Bloqué':
          stats.blocked++;
          break;
        default:
          break;
      }
    });

    return stats;
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'En attente':
        return 'bg-yellow-100 text-yellow-800';
      case 'En cours':
        return 'bg-blue-100 text-blue-800';
      case 'Terminé':
        return 'bg-green-100 text-green-800';
      case 'Bloqué':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-primary/10 p-6">
        <h3 className="text-lg font-semibold text-navy mb-4">Vue d'ensemble des tâches de l'équipe</h3>
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center justify-between p-3 border-b border-gray-100">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                  <div>
                    <div className="h-4 bg-gray-200 rounded w-24 mb-1"></div>
                    <div className="h-3 bg-gray-200 rounded w-16"></div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4].map(j => (
                    <div key={j} className="h-6 w-6 bg-gray-200 rounded-full"></div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-primary/10 p-6">
      <h3 className="text-lg font-semibold text-navy mb-4">Vue d'ensemble des tâches de l'équipe</h3>

      {members.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          Aucun membre dans l'équipe
        </div>
      ) : (
        <div className="space-y-4">
          {members.map((member) => (
            <div key={member._id} className="border-b border-gray-100 pb-4 last:border-b-0">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {member.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-medium text-navy">{member.name}</div>
                    <div className="text-sm text-gray-500">{member.job}</div>
                  </div>
                </div>

                <div className="flex items-center space-x-4 text-sm">
                  <span className="text-gray-600">Total: {member.stats.total}</span>
                  
                  <button
                    onClick={() => navigate(`/team/member/${member._id}`)}
                    className="bg-primary text-white px-4 py-1 rounded-full text-xs hover:bg-secondary transition-colors"
                  >
                    Détails
                  </button>
                </div>
              </div>

              {member.assignedServices.length > 0 && (
                <div className="ml-13 mt-2">
                  <div className="flex flex-wrap gap-2">
                    {member.assignedServices.slice(0, 3).map((service, idx) => (
                      <span
                        key={idx} 
                        className={`px-2 py-1 rounded-full text-xs ${getStatusColor(service.status)}`}
                        title={`${service.serviceName} - ${service.status}`}
                      >
                        {service.serviceName}
                      </span>
                    ))}
                    {member.assignedServices.length > 3 && (
                      <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-600">
                        +{member.assignedServices.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TeamTaskOverview;