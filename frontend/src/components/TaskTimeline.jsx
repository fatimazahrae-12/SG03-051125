import { formatCommandeDate } from "../utils";

function TaskTimeline({ assignedServices = [] }) {
  const normalizeStatus = (value = '') =>
    value.toString().toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/gi, '').trim();

  const deriveStatus = (service) =>
    service?.status || service?.globalStatus || service?.assignStatus || 'En attente';

  const sortedServices = [...assignedServices].sort(
    (a, b) => new Date(b.commandeDate) - new Date(a.commandeDate)
  );

  const getStatusColor = (status) => {
    const s = normalizeStatus(status);
    if (s === 'termine') return 'bg-green-500';
    if (s === 'en cours') return 'bg-yellow-500';
    if (s === 'en attente') return 'bg-blue-500';
    if (s === 'bloque') return 'bg-red-500';
    return 'bg-gray-500';
  };

  const renderStatusBadge = (status) => {
    const s = normalizeStatus(status);
    const base = 'px-2 py-1 rounded-full text-xs font-medium ';
    if (s === 'termine') return base + 'bg-green-100 text-green-800';
    if (s === 'en cours') return base + 'bg-yellow-100 text-yellow-800';
    if (s === 'en attente') return base + 'bg-blue-100 text-blue-800';
    if (s === 'bloque') return base + 'bg-red-100 text-red-800';
    return base + 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-primary/10 p-6">
      <h3 className="text-lg font-semibold text-navy mb-4">Historique des Tâches</h3>
      
      {sortedServices.length === 0 ? (
        <p className="text-gray-500 text-center py-4">Aucune tâche assignée</p>
      ) : (
        <div className="space-y-4">
          {sortedServices.slice(0, 5).map((service, index) => (
            <div key={`${service.commandeId}-${service.serviceId || index}`} className="flex items-start">
              <div className="flex flex-col items-center mr-4">
                <div className={`w-3 h-3 rounded-full ${getStatusColor(service.status)}`}></div>
                {index < sortedServices.length - 1 && (
                  <div className="w-0.5 h-12 bg-gray-200 mt-1"></div>
                )}
              </div>
              
              <div className="flex-1 pb-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-navy">{service.serviceName}</h4>
                      <p className="text-sm text-violet-deep">Commande: {service.commandeId}</p>
                    </div>
                    <span className={renderStatusBadge(deriveStatus(service))}>
                      {deriveStatus(service)}
                    </span>
                  </div>
                  
                  <div className="mt-2 text-xs text-gray-500">
                    Assignée le: {formatCommandeDate(service.commandeDate)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TaskTimeline;
