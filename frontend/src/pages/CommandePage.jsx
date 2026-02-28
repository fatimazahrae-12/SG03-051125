import React from 'react'
import Header from '../components/Header.jsx'
import Front from '../components/Front.jsx'
import Widget from '../components/Widget.jsx'
import TableCommandes from '../components/TableCommandes.jsx'
import QuickActions from '../components/QuickActions.jsx'
import TableBody from '../components/TableBody.jsx'
import TableHeader from '../components/TableHeader.jsx'
import ESIndividual from '../components/ESIndividual.jsx'
import NewCommandeOptions from '../components/NewCommandeOptions.jsx'
import { useState, useEffect } from 'react'
import { useNavigate } from "react-router-dom";
import SubTableHeader from '../components/SubTableHeader.jsx';
import SubTableBody from '../components/SubTableBody.jsx';
import FacturePreview from '../components/FacturePreview.jsx';
import { getInitiales, formatStatus, formatCommandeDate, authFetch, formatDate } from '../utils'
import { useAuth } from '../context/AuthContext.jsx';
import SuccessModal from '../components/SuccessModal.jsx';
import ConfirmationModal from '../components/Confirmation.jsx';

function CommandePage() {
    const navigate = useNavigate();
    const { user,logout } = useAuth();
    console.log("User : ",user);

    const [membres, setMembres] = useState([]);
    const [search, setSearch] = useState("");
    const [commandeFilter, setCommandeFilter] = useState("Tous");
    const [selectedDate, setSelectedDate] = useState("");
    const [sortOrder, setSortOrder] = useState("desc");
    const [expandedCommande, setExpandedCommande] = useState(null);
    const [ commandes , setCommandes ] = useState([]);
    const [showFacturePreview, setShowFacturePreview] = useState(false);
const [previewFactureSettings, setPreviewFactureSettings] = useState(null);
const [previewSelectedCommande, setPreviewSelectedCommande] = useState(null);
const [previewCalculs, setPreviewCalculs] = useState(null);
const [previewAutoGeneratePDF, setPreviewAutoGeneratePDF] = useState(false);
const [confirmDelete, setConfirmDelete] = useState({ open: false, type: null, payload: null });
const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
const [successMessage, setSuccessMessage] = useState("");
useEffect(() => {
    if (showDeleteSuccess) {
        const t = setTimeout(() => setShowDeleteSuccess(false), 2000);
        return () => clearTimeout(t);
    }
}, [showDeleteSuccess]);


    const filtredCommandes = commandes.filter((commande)=>{
        // If no search term, include all
        if (!search || search.trim() === '') {
            const matchesStatus = commandeFilter === "Tous" || commandeFilter === commande.statusCom;
            const matchesDate = !selectedDate || (commande.dateCommande && commande.dateCommande.startsWith(selectedDate));
            return matchesStatus && matchesDate;
        }

        const searchTerm = search.toLowerCase();

        const matchesSearch =
            (commande.idCommande && commande.idCommande.toLowerCase().includes(searchTerm)) ||
            (commande.clientName && commande.clientName.toLowerCase().includes(searchTerm)) ||
            (commande.clientCompany && commande.clientCompany.toLowerCase().includes(searchTerm)) ||
            (commande.services && commande.services.some(service =>
                (service.serviceName && service.serviceName.toLowerCase().includes(searchTerm)) ||
                (service.collaborateurs && service.collaborateurs.toLowerCase().includes(searchTerm))
            ));

        const matchesStatus = commandeFilter === "Tous" || commandeFilter === commande.statusCom;
        const matchesDate = !selectedDate || (commande.dateCommande && commande.dateCommande.startsWith(selectedDate));

        return matchesSearch && matchesStatus && matchesDate;
    });

    const sortedCommandes = filtredCommandes.sort((a, b) => {
        const dateA = new Date(a.dateCommande);
        const dateB = new Date(b.dateCommande);
        return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });


    function toggleCommande(id) {
        setExpandedCommande(expandedCommande === id ? null : id);
    }

        const [showNewCommandeModal, setShowNewCommandeModal] = useState(false);
    function countServicesByStatus(commandes,status) {
        let count = 0;

        commandes.forEach(commande => {
            if (Array.isArray(commande.services)) {
                commande.services.forEach(service => {
                    if(service.status === status) {
                        count++;
                    }
                });
            }
        });

        return count;
    }

    function countCommandesByStatus(commandes, status) {
        let count = 0;
        commandes.forEach(commande => {
            if (commande.statusCom === status) {
                count++;
            }
        });
        return count;
    }


    const fetchCommandes = async () => {
    try {
        const response = await authFetch('http://localhost:5000/api/commandes',{},logout);
        if(!response) return;
        if (!response.ok) {
        const errorData = await response.json();
        alert(errorData.message || "Erreur lors de la récupération des commandes.");
        return;
        }
        const data = await response.json();
        setCommandes(data);
    } catch (error) {
        console.error("Erreur réseau lors de la récupération des commandes :", error);
        alert("Erreur : ",error.message);
    }
    };

    useEffect(() => {
        fetchCommandes();
    }, []);

    useEffect(() => {
        authFetch('http://localhost:5000/api/membres',{},logout)
            .then(res => {
                if(!res) return;
                return res.json();
            })
            .then(data => setMembres(data))
            .catch(err => console.error('Erreur de chargement:', err));
    }, []);

    // Changer le staut de la commande vers Livrée quand elle est terminée
    const changerStatutCommande = async (commandeId, newStatus) => {
        try{
            const response = await authFetch(`http://localhost:5000/api/commandes/${commandeId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus })
            },logout);  
            if(!response) return; 
            const result = await response.json();
            if (!response.ok) {
                alert(result.message || "Erreur de mise à jour du statut.");
                return;
            } 
 
            setCommandes(prevCommandes => prevCommandes.map(c =>
            c.idCommande === commandeId
                ? { 
                    ...c, 
                    statusCom: newStatus
                }
                : c
            ));      
        }
        catch (err) {
            console.error(err);
            alert("Erreur réseau");
        }
    };

    // Supprimer une assignation (service) d'une commande
const supprimerAssignation = (commandeId, assignationId) => {
    setConfirmDelete({ open: true, type: 'assignation', payload: { commandeId, assignationId } });
};

    // Supprimer une commande toute entière
const supprimerCommande = (commandeId) => {
    setConfirmDelete({ open: true, type: 'commande', payload: { commandeId } });
};

const performDeletion = async () => {
    if (!confirmDelete.open || !confirmDelete.type) return;
    try {
        if (confirmDelete.type === 'commande') {
            const { commandeId } = confirmDelete.payload || {};
            const response = await authFetch(`http://localhost:5000/api/commandes/${commandeId}`, { method: 'DELETE' }, logout);
            if (!response) return;
            const result = await response.json();
            if (!response.ok) {
                alert(result.message || "Erreur lors de la suppression de la commande.");
                return;
            }
            await fetchCommandes();
            setSuccessMessage("Commande supprimée avec succès !");
        } else if (confirmDelete.type === 'assignation') {
            const { assignationId } = confirmDelete.payload || {};
            const response = await authFetch(`http://localhost:5000/api/assignations/${assignationId}`, { method: 'DELETE' }, logout);
            if (!response) return;
            const result = await response.json();
            if (!response.ok) {
                alert(result.message || "Erreur lors de la suppression de l'assignation.");
                return;
            }
            await fetchCommandes();
            setSuccessMessage("Assignation supprimée avec succès !");
        }
        setConfirmDelete({ open: false, type: null, payload: null });
        setShowDeleteSuccess(true);
    } catch (err) {
        console.error(err);
        alert("Erreur réseau");
    }
};

    const genererFactureDepuisCommande = async (cmd) => {
        try {
            // Vérifier s'il existe déjà une facture pour cette commande
            const checkRes = await authFetch('http://localhost:5000/api/factures', {}, logout);
            if (checkRes && checkRes.ok) {
                const list = await checkRes.json();
                const existingFacture = (list || []).find(f => f.idCommande === cmd.idCommande);
                if (existingFacture) {
                    setPreviewFactureSettings(existingFacture.factureSettings);
                    setPreviewCalculs(existingFacture.calculs);
                    setPreviewSelectedCommande({
                        client: {
                            name: cmd.clientName,
                            entreprise: cmd.clientCompany || '-' 
                        },
                        commande: {
                            id: cmd.idCommande,
                            price: Number(cmd.priceTotal || 0),
                            services: (cmd.services || []).map(s => ({
                                quantity: s.quantity,
                                name: s.serviceName,
                                price: s.price
                            }))
                        }
                    });
                    setPreviewAutoGeneratePDF(true);
                    setShowFacturePreview(true);
                    return;
                }
            }

            // Récupérer la prochaine séquence pour générer le numéro
            const nextRes = await fetch('http://localhost:5000/api/next-id/facture');
            const nextData = await nextRes.json();
            const padded = String(nextData.factureId || 0).padStart(3, '0');
            const factureId = `FAC-${padded}-${formatDate(new Date())}`;

            // Calculs basés sur le total de la commande (HT)
            const prixHT = Number(cmd.priceTotal || 0);
            const TVA = 20;
            const TVAM = (prixHT * TVA) / 100;
            const priceTTC = prixHT + TVAM;

            const payload = {
                idClient: cmd.idClient,
                idCommande: cmd.idCommande,
                calculs: { TVA, TVAM, remise: 0, remiseM: 0, frais: 0, priceTTC },
                factureSettings: {
                    id: factureId,
                    dateEmission: new Date().toISOString().split('T')[0],
                    dateEcheance: '',
                    notes: ''
                }
            };

            const res = await authFetch('http://localhost:5000/api/factures', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            }, logout);
            if (!res) return;
            if (!res.ok) {
                const errData = await res.json();
                alert(errData.message || 'Erreur lors de la création de la facture.');
                return;
            }

            const saved = await res.json();
            const success = document.createElement('div');
            success.className = 'fixed top-4 right-4 bg-green-100 text-green-800 px-6 py-3 rounded-lg shadow-lg';
            success.innerText = `Facture ${saved.id} créée pour ${cmd.idCommande}`;
            document.body.appendChild(success);
            setTimeout(() => success.remove(), 3000);

            setPreviewFactureSettings(payload.factureSettings);
            setPreviewCalculs(payload.calculs);
            setPreviewSelectedCommande({
                client: {
                    name: cmd.clientName,
                    entreprise: cmd.clientCompany || '-' 
                },
                commande: {
                    id: cmd.idCommande,
                    price: Number(cmd.priceTotal || 0),
                    services: (cmd.services || []).map(s => ({
                        quantity: s.quantity,
                        name: s.serviceName,
                        price: s.price
                    }))
                }
            });
            setPreviewAutoGeneratePDF(true);
            setShowFacturePreview(true);
        } catch (error) {
            console.error('Erreur facture:', error);
            alert('Erreur réseau lors de la génération de la facture.');
        }
    };

    const apercuCommande = (cmd) => {
        try {
            const prixHT = Number(cmd.priceTotal || 0);
            const TVA = 20;
            const TVAM = Math.round(((prixHT * TVA) / 100 + Number.EPSILON) * 100) / 100;
            const priceTTC = Math.round(((prixHT + TVAM) + Number.EPSILON) * 100) / 100;

            setPreviewFactureSettings({
                id: cmd.idCommande || '',
                dateEmission: new Date().toISOString().split('T')[0],
                dateEcheance: '',
                notes: ''
            });

            setPreviewCalculs({ TVA, TVAM, remise: 0, remiseM: 0, frais: 0, priceTTC });

            setPreviewSelectedCommande({
                client: {
                    name: cmd.clientName,
                    entreprise: cmd.clientCompany || '-'
                },
                commande: {
                    id: cmd.idCommande,
                    price: prixHT,
                    services: (cmd.services || []).map(s => ({
                        quantity: s.quantity,
                        name: s.serviceName,
                        price: s.price
                    }))
                }
            });

            setPreviewAutoGeneratePDF(false);
            setShowFacturePreview(true);
        } catch (err) {
            console.error('Erreur aperçu commande:', err);
            alert('Impossible d’afficher l’aperçu.');
        }
    };
    
    return (
        <>
            {confirmDelete.open && (
                <ConfirmationModal
                    title={confirmDelete.type === 'commande' ? 'Confirmation de suppression' : 'Confirmation de suppression'}
                    description={confirmDelete.type === 'commande' ? "Êtes-vous sûr de vouloir supprimer cette commande ? Cette action est irréversible." : "Êtes-vous sûr de vouloir supprimer cette assignation ?"}
                    onConfirm={performDeletion}
                    onClose={() => setConfirmDelete({ open: false, type: null, payload: null })}
                />
            )}
            {showDeleteSuccess && (
                <SuccessModal
                    title="Suppression réussie"
                    description={successMessage}
                    type="success"
                />
            )}
            <Header onglet = "Commandes" icon={getInitiales(user.name)}>
              <div className="px-6 py-8">
                <div className="w-full mx-auto">
                <Front 
                title="Gestion des Commandes"
                description="Optimisez le suivi de vos commandes de l'enregistrement à la livraison"
                                buttonText="Nouvelle Commande"
                                direction={''}
                                onOpenModal={() => setShowNewCommandeModal(true)}
                />
                                {showNewCommandeModal && (
                                    <NewCommandeOptions onClose={() => setShowNewCommandeModal(false)} />
                                )}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8" >

                <Widget number={countCommandesByStatus(commandes,"En attente")} status="En Attente" description="Commandes à traiter" icon="ri-time-line text-primary ri-xl" background="bg-primary/10" />
                <Widget number={countCommandesByStatus(commandes,"En cours")} status="En Cours" description="Commandes actives" icon="ri-tools-line text-secondary ri-xl" background="bg-secondary/10" />
                <Widget number={countCommandesByStatus(commandes,"Terminé")} status="Terminées" description="Commandes terminées" icon="ri-check-line text-green-600 ri-xl" background="bg-green-100" />
                <Widget number={countCommandesByStatus(commandes,"Bloqué")} status="Bloquées" description="Nécessitent attention" icon="ri-error-warning-line text-red-500 ri-xl" background="bg-red-100" />

                <Widget number={countServicesByStatus(commandes,"En attente")} status="En Attente" description="Services à traiter" icon="ri-time-line text-primary ri-xl" background="bg-primary/10" />
                <Widget number={countServicesByStatus(commandes,"En cours")} status="En Cours" description="Services actives" icon="ri-tools-line text-secondary ri-xl" background="bg-secondary/10" />
                <Widget number={countServicesByStatus(commandes,"Terminé")} status="Terminées" description="Serives terminées" icon="ri-check-line text-green-600 ri-xl" background="bg-green-100" />
                <Widget number={countServicesByStatus(commandes,"Bloqué")} status="Bloquées" description="Nécessitent attention" icon="ri-error-warning-line text-red-500 ri-xl" background="bg-red-100" />

                </div>
            </div>
            <div className="grid lg:grid-cols-7 gap-4">
                <div className="bg-white rounded-lg shadow-sm border border-primary/10 col-span-5">
                    <TableCommandes  searchValue={search} onSearchChange={setSearch}   commandeFilter={commandeFilter} setCommandeFilter={setCommandeFilter} selectedDate={selectedDate} setSelectedDate={setSelectedDate} sortOrder={sortOrder} setSortOrder={setSortOrder} />
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <TableHeader />
                                <tbody>
                                    {sortedCommandes.map((cmd) => (
                                        <React.Fragment key={cmd.idCommande}>

                                            <TableBody 
                                                idCommande={cmd.idCommande}
                                                dateCommande={formatCommandeDate(cmd.dateCommande)}
                                                clientName={cmd.clientName}
                                                clientCompany={cmd.clientCompany}
                                                clientType={cmd.clientType}
                                                status={formatStatus(cmd.statusCom)}
                                                priceToTal={cmd.priceTotal}
                                                onToggle={() => toggleCommande(cmd.idCommande)}
                                                isExpanded={expandedCommande === cmd.idCommande}
                                                onDelete={()=> supprimerCommande(cmd.idCommande)}
                                                onEdit={() => changerStatutCommande(cmd.idCommande, "Livré")}
                                                onGenerateInvoice={() => genererFactureDepuisCommande(cmd)}
                                                onPreview={() => apercuCommande(cmd)}
                                            />

                                            {expandedCommande === cmd.idCommande && (
                                                <>
                                                    <SubTableHeader />
                                                    {cmd.services.map((srv) => (

                                                        <SubTableBody 
                                                            key={srv.idService}
                                                            service={srv.serviceName}
                                                            status={formatStatus(srv.status)}
                                                            price={srv.price}
                                                            collaborateurs={srv.collaborateurs}
                                                            onDelete={() => supprimerAssignation(cmd.idCommande, srv.assignationId)}
                                                        />
                                                        
                                                    ))}
                                                </>
                                            )}
                                        </React.Fragment>
                                    ))}
                                </tbody>
                        </table>
                    </div>
                </div>

            <div className="col-span-2 space-y-3 sticky top-3 self-start h-fit">
                <QuickActions />
                <div
                    className="bg-white rounded-lg p-6 shadow-sm border border-primary/10"
                >
                    <h3 className="text-lg font-semibold text-navy mb-4">
                        Équipe Active
                    </h3>   
                    <div className="space-y-3">

                        {membres
                        .filter(membre => membre.status === "En ligne")
                        .map((membre, index) => (
                            <ESIndividual 
                            key={index}
                            id={membre.id}
                            icon={getInitiales(membre.name)}
                            name={membre.name}
                            job={membre.job}
                            status={membre.status}
                            />
                        ))}                        

                    </div>         
                </div> 
                
                
            </div>

            </div>

                </div>
              
            </Header>
            {showFacturePreview && previewFactureSettings && previewSelectedCommande && previewCalculs && (
                <FacturePreview
                    factureSettings={previewFactureSettings}
                    selectedCommande={previewSelectedCommande}
                    calculs={previewCalculs}
                    autoGeneratePDF={previewAutoGeneratePDF}
                    onClose={() => setShowFacturePreview(false)}
                />
            )}
        </>
    );
}
export default CommandePage;
