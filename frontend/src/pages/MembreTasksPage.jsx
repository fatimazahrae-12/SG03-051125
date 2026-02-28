import TableTasks from "../components/TableTasks";
import TasksTableHeader from "../components/TasksTableHeader";
import TasksTableBody from "../components/TasksTableBody";
import MembreHeader from "../components/MembreHeader";
import TaskStatistics from "../components/TaskStatistics";
import TaskTimeline from "../components/TaskTimeline";
import { useEffect, useState, useRef, useMemo } from "react";
import { getInitiales, formatCommandeDate, formatStatus, authFetch } from "../utils";
import { useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from 'react-toastify';

function MembreTasksPage({ membreId: propMembreId, isAdminViewing = false }) {
  const { logout, user: currentUser } = useAuth();
  const { membreId: urlMembreId } = useParams();
  const actualMembreId = propMembreId || urlMembreId;

  const [membre, setMembre] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [commandeFilter, setCommandeFilter] = useState("Tous");
  const [selectedDate, setSelectedDate] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
  const [newAssignations, setNewAssignations] = useState([]);
  const [adminNotifications, setAdminNotifications] = useState([]);
  const [showDetails, setShowDetails] = useState(false);
  const hasFetched = useRef(false);

  const normalizeStatus = (value = '') =>
    value.toString().toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/gi, '').trim();

  const deriveStatus = (service) =>
    service?.status || service?.globalStatus || service?.assignStatus || 'En attente';

  const filteredServices = useMemo(() => {
    if (!membre?.assignedServices) return [];
    const searchTerm = search.toLowerCase();

    return membre.assignedServices.filter((service) => {
      const collegueList = Array.isArray(service.collègues)
        ? service.collègues
        : Array.isArray(service.collegues)
        ? service.collegues
        : Array.isArray(service["collÃ¨gues"]) ? service["collÃ¨gues"] : [];
      const colleguesNames = collegueList.map((c) => c.name || "").join(" , ");

      const matchesSearch =
        (service.commandeId || "").toLowerCase().includes(searchTerm) ||
        colleguesNames.toLowerCase().includes(searchTerm) ||
        (service.serviceName || "").toLowerCase().includes(searchTerm);

      const matchesStatus =
        commandeFilter === "Tous" ||
        normalizeStatus(commandeFilter) === normalizeStatus(deriveStatus(service));

      const matchesDate = !selectedDate || (service.commandeDate || '').startsWith(selectedDate);
      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [membre, search, commandeFilter, selectedDate]);

  const sortedServices = useMemo(() => {
    return [...filteredServices].sort((a, b) => {
      const dateA = new Date(a.commandeDate || '');
      const dateB = new Date(b.commandeDate || '');
      return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });
  }, [filteredServices, sortOrder]);

  const countServicesByStatus = (status) => {
    if (!Array.isArray(membre?.assignedServices)) return 0;
    const target = normalizeStatus(status);
    return membre.assignedServices.reduce((count, service) =>
      normalizeStatus(deriveStatus(service)) === target ? count + 1 : count,
    0);
  };

  useEffect(() => {
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const showNotification = (message) => {
    toast.info(
      <span>
        Nouvelle tâche assignée : <strong>{message}</strong>
      </span>,
      {
        icon: () => (
          <div className=" flex justify-center items-center bg-primary rounded-lg p-[3px]">🔔</div>
        ),
      }
    );

    if (Notification.permission === "granted") {
      new Notification("Violet Vision", {
        body: `Nouvelle tâche assignée : ${message}`,
        icon: "/Violet-Vision-Logo.png",
      });
    }
  };

  const fetchMembre = async () => {
    try {
      const response = await authFetch(`http://localhost:5000/api/membres/${actualMembreId}`, {}, logout);
      if (!response) return;
      if (!response.ok) {
        const errorData = await response.json();
        alert(errorData.message || "Erreur lors de la récupération du membre.");
        return;
      }
      const data = await response.json();
      const servicesWithNewFlag = data.assignedServices || [];
      const newOnes = servicesWithNewFlag.filter((s) => s.isUnread);
      setNewAssignations(newOnes);

      newOnes.forEach((service) => showNotification(service.serviceName));
      setMembre(data);
      setLoading(false);
    } catch (error) {
      console.error("Erreur réseau lors de la récupération du membre :", error);
      alert("Erreur réseau, veuillez réessayer.");
    }
  };

  const fetchAdminNotifications = async () => {
    try {
      const response = await authFetch(`http://localhost:5000/api/membres/${currentUser.memberId}`, {}, logout);
      if (response && response.ok) {
        const data = await response.json();
        const servicesWithNewFlag = data.assignedServices || [];
        const newOnes = servicesWithNewFlag.filter((s) => s.isUnread);
        setAdminNotifications(newOnes);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des notifications admin :", error);
    }
  };

  useEffect(() => {
    if (!hasFetched.current) {
      fetchMembre();
      hasFetched.current = true;
    }
    if (isAdminViewing && currentUser?.role === 'admin' && currentUser.memberId) {
      fetchAdminNotifications();
    }
  }, [actualMembreId, isAdminViewing, currentUser]);

  const handleMarkOneAsRead = async (assignId) => {
    try {
      await authFetch(`http://localhost:5000/api/assignations/${assignId}/mark-read/${actualMembreId}`, {
        method: "PATCH",
      }, logout);
      setNewAssignations((prev) => prev.filter((service) => service.assignId !== assignId));
    } catch (error) {
      console.error("Erreur lors de la mise à jour de l'assignation :", error);
    }
  };

  const handleStatusChange = async (assignId, membreId, newStatus) => {
    if (!assignId) {
      alert("Aucune assignation trouvée pour cette ligne.");
      return;
    }
    try {
      console.log(`Updating status for assignId: ${assignId}, membreId: ${membreId}, newStatus: ${newStatus}`);
      
      const response = await authFetch(
        `http://localhost:5000/api/assignations/${assignId}/collaborateur/${membreId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ newStatus }),
        },
        logout
      );
      
      if (!response) {
        console.error('No response received from server');
        return;
      }
      
      const result = await response.json();
      console.log('Server response:', result);
      
      if (!response.ok) {
        console.error('Server returned error:', result.message);
        alert(result.message || "Erreur de mise à jour du statut.");
        return;
      }
      // Optimistic update for instant UI feedback
      setMembre((prev) => {
        if (!prev?.assignedServices) return prev;
        const updated = prev.assignedServices.map((srv) => {
          if ((srv.assignId || srv._id || srv.id) === assignId) {
            return {
              ...srv,
              status: newStatus,
              globalStatus: newStatus,
              assignStatus: newStatus,
            };
          }
          return srv;
        });
        return { ...prev, assignedServices: updated };
      });
      
      // Small delay to let user see the change, then refresh to ensure consistency
      setTimeout(async () => {
        try {
          await fetchMembre();
        } catch (error) {
          console.error('Error refreshing data:', error);
          // If refresh fails, revert the optimistic update
          setMembre((prev) => {
            if (!prev?.assignedServices) return prev;
            const reverted = prev.assignedServices.map((srv) => {
              if ((srv.assignId || srv._id || srv.id) === assignId) {
                return {
                  ...srv,
                  status: result.assignation?.collaborateurs?.find(c => c.collaborateurId === membreId)?.assignStatus || srv.status,
                  globalStatus: result.assignation?.globalStatus || srv.globalStatus,
                  assignStatus: result.assignation?.collaborateurs?.find(c => c.collaborateurId === membreId)?.assignStatus || srv.assignStatus,
                };
              }
              return srv;
            });
            return { ...prev, assignedServices: reverted };
          });
        }
      }, 800);
    } catch (err) {
      console.error(err);
      alert("Erreur réseau");
    }
  };

  const handleMembreStatusChange = async (newStatus) => {
    try {
      const res = await authFetch(`http://localhost:5000/api/member/${membre.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      }, logout);
      if (!res) return;
      if (!res.ok) throw new Error("Erreur lors de la mise à jour du statut du membre");
      const updatedMembre = await res.json();
      setMembre((prev) => ({ ...prev, status: updatedMembre.status }));
    } catch (error) {
      console.error("Erreur de mise à jour du statut du membre :", error);
    }
  };

  if (loading) return <div>Chargement...</div>;
  if (!membre) return <div>Membre introuvable</div>;

  const totalTaskCount = membre.assignedServices ? membre.assignedServices.length : 0;
  const canEditStatus = !isAdminViewing && currentUser?.memberId === actualMembreId;

  return (
    <>
      <MembreHeader
        icon={getInitiales(membre.name)}
        name={membre.name}
        job={membre.job}
        status={membre.status}
        onStatusChange={isAdminViewing ? null : handleMembreStatusChange}
        newAssignations={isAdminViewing ? adminNotifications : newAssignations}
        onMarkOneAsRead={isAdminViewing ? null : handleMarkOneAsRead}
        titleOverride={isAdminViewing ? `Tâches de ${membre.name}` : null}
      />
      <main className="px-6 py-8 bg-white min-h-screen">
        <div className="bg-white rounded-lg shadow-sm border border-primary/10 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-800">{membre.name}</h2>
              <p className="text-gray-600">{membre.job}</p>
              <p className="text-lg font-semibold text-primary mt-2">
                Total des tâches: <span className="text-2xl">{totalTaskCount}</span>
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="bg-primary hover:bg-violet-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-300 flex items-center"
              >
                <span>{showDetails ? 'Masquer Détails' : 'Voir Détails'}</span>
                <i className={`ml-2 ri-arrow-${showDetails ? 'up' : 'down'}-s-line text-lg`}></i>
              </button>
            </div>
          </div>
        </div>

        {showDetails && (
          <>
            <TaskStatistics membre={membre} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg shadow-sm border border-primary/10 relative">
                  <TableTasks
                    searchValue={search}
                    onSearchChange={setSearch}
                    commandeFilter={commandeFilter}
                    setCommandeFilter={setCommandeFilter}
                    selectedDate={selectedDate}
                    setSelectedDate={setSelectedDate}
                    sortOrder={sortOrder}
                    setSortOrder={setSortOrder}
                    titleOverride={isAdminViewing ? `Liste de Tâches - ${membre.name}` : null}
                  />
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <TasksTableHeader />
                      <tbody>
                        {sortedServices.map((service, index) => {
                          const derivedStatus = deriveStatus(service);
                          const formattedStatus = formatStatus(derivedStatus || '');
                          
                          // Debug logging
                          if (derivedStatus === 'Terminé') {
                            console.log('Rendering service with Terminé status:', {
                              serviceName: service.serviceName,
                              derivedStatus,
                              formattedStatus,
                              serviceStatus: service.status,
                              serviceGlobalStatus: service.globalStatus,
                              serviceAssignStatus: service.assignStatus
                            });
                          }
                          
                          return (
                            <TasksTableBody
                              key={`${service.commandeId || 'unknown'}-${service.serviceId || index}-${derivedStatus}`}
                              idCommande={service.commandeId || 'N/A'}
                              dateCommande={formatCommandeDate(service.commandeDate || '')}
                              service={service.serviceName || 'N/A'}
                              status={formattedStatus}
                              collegues={service.collegues || service.collègues || service["collÃ¨gues"] || []}
                              canEdit={canEditStatus}
                              assignationId={service.assignId || service.assignationId || service._id || service.id}
                              serviceName={service.serviceName || 'Service'}
                              onStatusChange={(newStatus) => {
                                const assignId = service.assignId || service.assignationId || service._id || service.id;
                                handleStatusChange(assignId, actualMembreId, newStatus);
                              }}
                            />
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div>
                <TaskTimeline assignedServices={membre.assignedServices || []} />
              </div>
            </div>
          </>
        )}
      </main>
    </>
  );
}
export default MembreTasksPage;
