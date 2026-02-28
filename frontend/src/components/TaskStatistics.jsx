import React from 'react';

function TaskStatistics({ membre }) {
  const normalizeStatus = (value = '') =>
    value.toString().toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/gi, '').trim();

  const deriveStatus = (service) => {
    // Check in order of priority
    if (service?.status) return service.status;
    if (service?.globalStatus) return service.globalStatus;
    if (service?.assignStatus) return service.assignStatus;
    return 'En attente';
  };

  const countServicesByStatus = (status) => {
    if (!Array.isArray(membre?.assignedServices)) return 0;
    const target = normalizeStatus(status);
    
    // Debug logging
    if (status === 'Terminé') {
      console.log('=== DEBUG TASK STATISTICS ===');
      console.log('Total services:', membre.assignedServices.length);
      membre.assignedServices.forEach((service, index) => {
        const derived = deriveStatus(service);
        console.log(`Service ${index}:`, {
          serviceName: service.serviceName,
          status: service.status,
          globalStatus: service.globalStatus,
          assignStatus: service.assignStatus,
          derivedStatus: derived,
          normalizedDerived: normalizeStatus(derived),
          normalizedTarget: target
        });
      });
    }
    
    return membre.assignedServices.reduce((count, service) => {
      const derivedStatus = deriveStatus(service);
      const normalizedDerived = normalizeStatus(derivedStatus);
      const isMatch = normalizedDerived === target;
      
      if (status === 'Terminé' && isMatch) {
        console.log('MATCH FOUND:', service.serviceName, derivedStatus);
      }
      
      return isMatch ? count + 1 : count;
    }, 0);
  };

  const totalTasks = membre.assignedServices?.length || 0;
  const completedTasks = countServicesByStatus('Terminé');
  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-100">
        <div className="text-2xl font-bold text-blue-600">{totalTasks}</div>
        <div className="text-sm text-blue-800">Total Tâches</div>
      </div>
      
      <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-4 border border-green-100">
        <div className="text-2xl font-bold text-green-600">{completedTasks}</div>
        <div className="text-sm text-green-800">Terminées</div>
      </div>
      
      <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl p-4 border border-yellow-100">
        <div className="text-2xl font-bold text-yellow-600">{countServicesByStatus('En cours')}</div>
        <div className="text-sm text-yellow-800">En Cours</div>
      </div>
      
      <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-xl p-4 border border-orange-100">
        <div className="text-2xl font-bold text-orange-600">{completionPercentage}%</div>
        <div className="text-sm text-orange-800">Complétion</div>
      </div>
    </div>
  );
}

export default TaskStatistics;
