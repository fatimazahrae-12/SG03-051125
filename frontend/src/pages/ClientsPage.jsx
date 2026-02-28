import Header from '../components/Header.jsx';
import Front from '../components/Front.jsx';
import Widget from '../components/Widget.jsx';
import TableClients from '../components/TableClients.jsx';
import ClientsTableHeader from '../components/ClientsTableHeader.jsx';
import ClientsTableBody from '../components/ClientsTableBody.jsx';
import HeroSlider from '../components/HeroSlider.jsx';
import { useEffect, useState } from 'react';
import AddClientModal from '../components/AddClientModal.jsx';
import SuccessModal from '../components/SuccessModal.jsx';
import { getInitiales, formatCommandeDate, authFetch } from '../utils';
import { useAuth } from "../context/AuthContext";

function ClientsPage() {
    const { user, logout } = useAuth();
    const [clients, setClients] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [clientToEdit, setClientToEdit] = useState(null);
    const [search, setSearch] = useState("");
    const [commandeFilter, setCommandeFilter] = useState("all");
    const [clientTypeFilter, setClientTypeFilter] = useState("all");
    const [selectedDate, setSelectedDate] = useState("");
    const [dateSortOrder, setDateSortOrder] = useState("desc");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [clientToDelete, setClientToDelete] = useState(null);
    const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
    const [showAddSuccess, setShowAddSuccess] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    function getLastCommande(client) {
        if (!Array.isArray(client.commandes) || client.commandes.length === 0) {
            return null;
        }
        return client.commandes.reduce((latest, current) => {
            const latestDate = new Date(latest.date);
            const currentDate = new Date(current.date);
            if (isNaN(currentDate)) return latest;
            if (isNaN(latestDate)) return current;
            return currentDate > latestDate ? current : latest;
        });
    }

    function getTotalPrice(client) {
        if (!client.commandes || client.commandes.length === 0) return 0;
        return client.commandes.reduce((total, commande) => total + (commande.price || 0), 0);
    }

    function countPendingOrders (clients) {
        let count = 0;
        clients.forEach(client => {
            if (Array.isArray(client.commandes)) {
                client.commandes.forEach(commande => {
                    if (commande.status !== "Terminé" && commande.status !== "Livré" ) {
                        count++;
                    }
                });
            }
        });
        return count;
    };

    function sumAllOrderPrices(clients) {
        let total = 0;
        clients.forEach(client => {
            if (Array.isArray(client.commandes)) {
                client.commandes.forEach(commande => {
                    if (typeof commande.price === 'number') {
                        total += commande.price;
                    }
                });
            }
        });
        return total;
    };

    function countNewClientsThisMonth(clients) {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();
        return clients.filter(client => {
            if (!client.createdAt) return false;
            const createdDate = new Date(client.createdAt);
            return (
                createdDate.getMonth() === currentMonth &&
                createdDate.getFullYear() === currentYear
            );
        }).length;
    };

    useEffect(() => {
        authFetch('http://localhost:5000/api/clients/commandes',{},logout)
            .then(res => {
                if(!res) return;
                return res.json();})
            .then(data => setClients(data))
            .catch(err => console.error('Erreur de chargement:', err));
    }, []);

    const ajouterClient = async (client) => {
        try{
            const response = await authFetch("http://localhost:5000/api/clients", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(client),
            },logout);
            if(!response) return;
            const newClient = await response.json();
            if(!response.ok){
                alert(newClient.message || "Erreur lors de la création du client");
                return;
            }
            setClients((prev) => [...prev, newClient]);
            
            const clientDisplayName = newClient?.type === 'company' ? newClient?.entreprise : newClient?.name;
            setSuccessMessage(`Client "${clientDisplayName || 'inconnu'}" ajouté avec succès`);
            setShowAddSuccess(true);    

        }
        catch (error) {
            alert("Erreur : " + error.message);
        }
    };

    useEffect(() => {
        console.log("Clients mis à jour :", clients);
    }, [clients]);

    const modifierClient = async (client) => {
        try{
            const response = await authFetch(`http://localhost:5000/api/clients/${client.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(client),
            },logout);
            if(!response) return;
            const modifie = await response.json();
            if(!response.ok) {
                alert(modifie.message || "Erreur lors de la modification du client");
                return;
            }
            setClients((prev) => prev.map((m) => (m._id === modifie._id ? modifie : m)));

            const clientDisplayName = modifie?.type === 'company' ? modifie?.entreprise : modifie?.name;
            setSuccessMessage(`Client "${clientDisplayName || 'inconnu'}" modifié avec succès`);
            setShowAddSuccess(true);    
            
        }
        catch (error) {
            alert("Erreur : "+ error.message);
        }
    };

    const supprimerClient = async (id) => {
        const client = clients.find((m) => m._id === id);
        setClientToDelete({id, client});
        setShowDeleteConfirm(true);
    };

    const confirmDeleteClient = async () => {
        if (!clientToDelete) return;
        
        try{
            const response = await authFetch(`http://localhost:5000/api/clients/${clientToDelete.id}`, { method: "DELETE" },logout);
            if(!response) return;
            const result = await response.json();
            if(!response.ok) {
                alert(result.message || "Erreur de la suppression du client");
                setShowDeleteConfirm(false);
                setClientToDelete(null);
                return;
            }
            setClients((prev) => prev.filter((m) => m._id !== clientToDelete.id));
            setShowDeleteConfirm(false);
            setClientToDelete(null);
            setShowDeleteSuccess(true);
        }
        catch (error) {
            alert("Erreur : " + error.message);
            setShowDeleteConfirm(false);
            setClientToDelete(null);
        }
    };

    const closeDeleteSuccess = () => {
        setShowDeleteSuccess(false);
    };

    return (
        <>
            <Header onglet="Clients" icon={getInitiales(user.name)}>
                <div className="p-4 sm:p-6">
                    <div className="w-full mx-auto">
                        <Front 
                            title="Gestion des Clients"
                            description="Gérez vos relations clients et suivez leur historique d'achats"
                            buttonText="Nouveau Client"
                            direction=""
                            onOpenModal={() => setIsModalOpen(true)}
                            className="h-80"
                            buttonIcon="ri-user-add-line"
                        /> 
                        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
                            <Widget number={clients.length} status="Clients Actifs" description="Total des clients" icon="ri-user-line text-purple-main ri-xl" background="bg-purple-50" />
                            <Widget number={countNewClientsThisMonth(clients)} status="Nouveaux Clients" description="Ce mois-ci" icon="ri-user-add-line text-purple-main ri-xl" background="bg-purple-50" />
                            <Widget number={`DH ${sumAllOrderPrices(clients)}`} status="Chiffre d'Affaires" description="Total généré (Hors Taxes)" icon="ri-money-euro-circle-line text-purple-main ri-xl" background="bg-purple-50" />
                            <Widget number={countPendingOrders(clients)} status="Commandes Actives" description="Non terminées" icon="ri-shopping-cart-line text-purple-main ri-xl" background="bg-purple-50" />
                        </div>
                        
                        {/* Client Table Section - Full Width */}
                        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                            <TableClients searchValue={search} onSearchChange={setSearch} commandeFilter={commandeFilter} setCommandeFilter={setCommandeFilter} clientTypeFilter={clientTypeFilter} setClientTypeFilter={setClientTypeFilter} selectedDate={selectedDate} setSelectedDate={setSelectedDate} dateSortOrder={dateSortOrder} setDateSortOrder={setDateSortOrder}/>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <ClientsTableHeader />
                                    <tbody>
                                    {clients
                                        .filter(client => {
                                            const matchesSearch =
                                                (client.name && client.name.toLowerCase().includes(search.toLowerCase())) ||
                                                (client.entreprise && client.entreprise.toLowerCase().includes(search.toLowerCase())) ||
                                                (client.email && client.email.toLowerCase().includes(search.toLowerCase())) ||
                                                (client.type === 'individual' ? 'particulier' : 'entreprise').includes(search.toLowerCase());

                                            const hasCommande =
                                                Array.isArray(client.commandes) && client.commandes.length > 0;

                                            if (commandeFilter === "avec" && !hasCommande) return false;
                                            if (commandeFilter === "sans" && hasCommande) return false;

                                            if (clientTypeFilter === "particulier" && client.type !== "individual") return false;
                                            if (clientTypeFilter === "entreprise" && client.type !== "company") return false;

                                            const matchesDate = !selectedDate || (client.createdAt && client.createdAt.startsWith(selectedDate));

                                            return matchesSearch && matchesDate;
                                        })
                                        .sort((a, b) => {
                                            const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
                                            const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
                                            return dateSortOrder === "asc" ? dateA - dateB : dateB - dateA;
                                        })
                                        .map(client => {
                                            const lastCommande = getLastCommande(client);
                                            const dateLastCom = formatCommandeDate(lastCommande?.date);
                                            const totalPrice = getTotalPrice(client);
                                            const clientNameForInitials = client.type === 'company' ? client.entreprise : client.name;
                                            const initials = getInitiales(clientNameForInitials);

                                            return (
                                                <ClientsTableBody
                                                    key={client._id}
                                                    icon={initials}
                                                    name={client.name}
                                                    entreprise={client.entreprise}
                                                    clientType={client.type || 'individual'}
                                                    email={client.email}
                                                    phoneNumber={client.phone}
                                                    adresse={client.adresse}
                                                    idLastCom={lastCommande ? lastCommande.id : 'N/A'}
                                                    dateLastCom={dateLastCom}
                                                    totalPrice={totalPrice > 0 ? `${totalPrice} DH` : 'N/A'}
                                                    totalCom={client.commandes ? `${client.commandes.length} commandes` : '0 commande'}
                                                    onDelete={() => supprimerClient(client._id)}
                                                    onEdit={() => setClientToEdit(client)}
                                                />
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </Header>
            {isModalOpen && (
                <AddClientModal
                    onClose={() => setIsModalOpen(false)}
                    onSubmit={ajouterClient}
                />
            )}
            {clientToEdit && (
                <AddClientModal
                    initialData={clientToEdit}
                    onClose={() => setClientToEdit(null)}
                    onSubmit={modifierClient}
                />
            )}
            
            {/* Modal Confirmation Suppression */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
                        <div className="text-center">
                            <h3 className="text-xl font-bold text-navy mb-2">Confirmer la suppression</h3>
                            <p className="text-gray-700 mb-6">Voulez-vous vraiment supprimer le client "{clientToDelete?.client?.type === 'company' ? clientToDelete?.client?.entreprise : clientToDelete?.client?.name}" ?</p>
                        </div>
                        <div className="flex justify-center gap-4">
                            <button 
                                onClick={() => {
                                    setShowDeleteConfirm(false);
                                    setClientToDelete(null);
                                }}
                                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                            >
                                Non
                            </button>
                            <button 
                                onClick={confirmDeleteClient}
                                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                            >
                                Oui
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Modal Succès Suppression */}
            {showDeleteSuccess && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
                        <div className="text-center">
                            <h3 className="text-xl font-bold text-green-600 mb-2">Succès</h3>
                            <p className="text-gray-700 mb-6">Le client a été supprimé avec succès.</p>
                        </div>
                        <div className="mt-6">
                            <button onClick={closeDeleteSuccess} className="w-full px-4 py-2 bg-primary text-white rounded-lg">OK</button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Modal Succès Ajout Client */}
            {showAddSuccess && (
                <SuccessModal
                    title="Succès"
                    description={successMessage}
                    type="success"
                    onClose={() => setShowAddSuccess(false)}
                />
            )}
        </>
    );
}
export default ClientsPage;