import Header from "../components/Header";
import Front from "../components/Front";
import ClientInformations from "../components/ClientInformations";
import CalculTaxe from "../components/CalculTaxe";
import FactureSettings from "../components/FactureSettings";
import FacturePreview from "../components/FacturePreview";
import ConfirmationModal from "../components/Confirmation";
import SuccessModal from "../components/SuccessModal";
import HeroSlider from "../components/HeroSlider";
import { useState, useEffect } from "react";
import { authFetch, getInitiales } from "../utils";
import { useAuth } from "../context/AuthContext";
import { jsPDF } from "jspdf";

function FacturePage() {
    const { user, logout } = useAuth();
    const [ selectedCommande, setSelectedCommande] = useState(null);
    const [ clients, setClients] = useState([]);
    const [factures, setFactures] = useState([]);
    const [facture, setFacture] = useState(null);
    const [isFactureExist, setIsFactureExist] = useState(false);
    const [openPreview, setOpenPreview] = useState(false);
    const [openDeleteModal, setOpenDeleteModal] = useState(false);
    const [loadingFactures, setLoadingFactures] = useState(false);
    const [search, setSearch] = useState("");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
    const [selectedDate, setSelectedDate] = useState("");
    const [sortOrder, setSortOrder] = useState("desc");
    const [modalContent, setModalContent] = useState({
        type: '', // 'success' | 'delete' | 'create' | 'error'
        title: '',
        description: ''
    });
    const [openSuccessModal, setOpenSuccessModal] = useState(false);
    const [factureToDelete, setFactureToDelete] = useState(null);
    const [showFacturePreview, setShowFacturePreview] = useState(false);
    const [previewFactureSettings, setPreviewFactureSettings] = useState(null);
    const [previewSelectedCommande, setPreviewSelectedCommande] = useState(null);
    const [previewCalculs, setPreviewCalculs] = useState(null);
    const [previewAutoGeneratePDF, setPreviewAutoGeneratePDF] = useState(false);

    const [calculs, setCalculs] = useState({
        TVA: 20, // Fixed VAT rate of 20%
        TVAM: 0,
        remise: 0,
        remiseM: 0,
        frais: 0,
        priceTTC: 0
    });
    const [factureSettings, setFactureSettings] = useState({
        id: "",
        dateEmission: "",
        dateEcheance: "",
        notes: ""
    });
    const [generatePDF, setGeneratePDF] = useState(false);
    const [save, setSave] = useState(false);

    const getClientNameById = (id) => {
        const c = clients.find((cl) => (cl._id === id || cl.id === id));
        return c && c.name ? c.name : (id || '-');
    };

    const apercuFacture = (f) => {
        try {
            // Find client and command details from the loaded clients state
            const client = clients.find(c => c.id === f.idClient || c._id === f.idClient);
            const commande = client?.commandes?.find(c => c.id === f.idCommande || c._id === f.idCommande);

            // Create services array from command data (if available), otherwise use mock
            let services = [];
            if (commande && commande.services && commande.services.length > 0) {
                services = commande.services.map(s => ({
                    name: s.name || s.serviceName, // Handle both potential field names
                    quantity: s.quantity || 1,
                    price: s.price
                }));
            } else if (f.services && f.services.length > 0) {
                services = f.services;
            } else {
                services = [{
                    name: `Facture ${f.id || f._id}`,
                    quantity: 1,
                    price: (f.calculs?.priceTTC || 0) / (1 + (f.calculs?.TVA || 20) / 100) // Convert TTC to HT
                }];
            }

            // Create mock commande data for preview
            const mockCommande = {
                id: f.idCommande || f._id,
                idCommande: f.idCommande || f._id,
                clientName: client ? client.name : getClientNameById(f.idClient),
                price: (f.calculs?.priceTTC || 0) / (1 + (f.calculs?.TVA || 20) / 100), // Convert TTC to HT
                priceTotal: f.calculs?.priceTTC || 0,
                createdAt: f.createdAt,
                services: services
            };

            // Set up preview data
            setPreviewFactureSettings(f.factureSettings || {
                id: f.id || '',
                dateEmission: f.createdAt ? new Date(f.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                dateEcheance: '',
                notes: ''
            });

            setPreviewCalculs(f.calculs || {
                TVA: 20,
                TVAM: 0,
                remise: 0,
                remiseM: 0,
                frais: 0,
                priceTTC: 0
            });

            setPreviewSelectedCommande({
                client: {
                    name: client ? client.name : getClientNameById(f.idClient),
                    entreprise: client ? (client.entreprise || '-') : '-',
                    id: f.idClient
                },
                commande: mockCommande
            });

            setPreviewAutoGeneratePDF(false);
            setShowFacturePreview(true);
        } catch (error) {
            console.error('Erreur aperçu facture:', error);
            alert('Erreur lors de l\'aperçu de la facture');
        }
    };

    // Filtered and sorted factures
    const filteredFactures = factures.filter((f) => {
        // Search filter
        if (search && search.trim() !== '') {
            const searchTerm = search.toLowerCase();
            const matchesSearch =
                (f.id && f.id.toLowerCase().includes(searchTerm)) ||
                (f.idCommande && f.idCommande.toLowerCase().includes(searchTerm)) ||
                (f.idClient && f.idClient.toLowerCase().includes(searchTerm)) ||
                (getClientNameById(f.idClient) && getClientNameById(f.idClient).toLowerCase().includes(searchTerm)) ||
                (f.createdAt && new Date(f.createdAt).toLocaleDateString('fr-FR').toLowerCase().includes(searchTerm)) ||
                (f.calculs?.priceTTC && f.calculs.priceTTC.toString().includes(searchTerm));

            if (!matchesSearch) return false;
        }

        // Date filter
        if (selectedDate && f.createdAt) {
            const factureDate = new Date(f.createdAt).toISOString().split('T')[0];
            if (factureDate !== selectedDate) return false;
        }

        return true;
    });

    // Sorted factures
    const sortedFactures = filteredFactures.sort((a, b) => {
        const dateA = new Date(a.createdAt);
        const dateB = new Date(b.createdAt);
        return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
    });

    const handleDownloadFacture = (f) => {
        const doc = new jsPDF();
        const dateStr = f.createdAt ? new Date(f.createdAt).toLocaleDateString('fr-FR') : '';
        const totalStr = f.calculs?.priceTTC ? Number(f.calculs.priceTTC).toFixed(2) : '0.00';
        const clientStr = getClientNameById(f.idClient);
        doc.setFontSize(16);
        doc.text(`Facture ${f.id || ''}`, 20, 20);
        doc.setFontSize(12);
        doc.text(`Date: ${dateStr}`, 20, 30);
        doc.text(`Client: ${clientStr}`, 20, 38);
        doc.text(`Commande: ${f.idCommande || ''}`, 20, 46);
        doc.text(`Total TTC: ${totalStr} DH`, 20, 54);
        doc.save(`${f.id || 'facture'}.pdf`);
    };

    useEffect(() => {
        if (!selectedCommande?.commande) {
            setIsFactureExist(false);
            setFacture(null);
            return;
        }
        const factureExistante = factures.find(f => f.idCommande === selectedCommande.commande.id);
        const exists = !!factureExistante;
        setIsFactureExist(exists);
        if (exists) {
            setFacture(factureExistante);
        } else {
            setFacture(null);
        }
    }, [selectedCommande, factures]);

    const handleSaveFacture = async () => {
        if (!selectedCommande || !selectedCommande.client || !selectedCommande.commande ) {
            setModalContent({
                type: 'error',
                title: 'Commande incomplète',
                description: "Veuillez sélectionner une commande complète avec les informations nécessaires et une date d’échéance avant d'enregistrer la facture."
            });
            setOpenSuccessModal(true);
            setTimeout(() => setOpenSuccessModal(false), 3000);        
            return;
        }

        setSave(true);

        const newFacture = {
            id: factureSettings.id,
            idClient: selectedCommande.client.id,
            idCommande: selectedCommande.commande.id,
            calculs: calculs,
            factureSettings: factureSettings
        };

        try {
            const res = await authFetch('http://localhost:5000/api/factures', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(newFacture)
            },logout);
            if(!res) return;

            if (!res.ok) throw new Error("Erreur de sauvegarde");

            const savedFacture = await res.json();
            setFactures((prev) => [...prev, savedFacture]);

            setModalContent({
                type: 'success',
                title: 'Facture enregistrée avec succès !',
                description: "La facture a été ajoutée à votre base de données."
            });
            setOpenSuccessModal(true);
            setTimeout(() => {setOpenSuccessModal(false); setSave(false);}, 3000);

            if(generatePDF){
                setOpenPreview(true);
            }

        } catch (error) {
            console.error("Erreur :", error);
            setModalContent({
                type: 'error',
                title: 'Échec de l’enregistrement',
                description: "Une erreur est survenue lors de la sauvegarde de la facture."
            });
            setOpenSuccessModal(true);
            setTimeout(() => setOpenSuccessModal(false), 3000);
        }
    };

    const handleDeleteFacture = async (f) => {
        setFactureToDelete(f);
        setShowDeleteConfirm(true);
    };

    const confirmDeleteFacture = async () => {
        if (!factureToDelete) return;
        
        try {
            const res = await authFetch(`http://localhost:5000/api/factures/${factureToDelete._id}`, { method: 'DELETE' }, logout);
            if(!res) return;
            if (!res.ok) throw new Error("Erreur lors de la suppression");
            setFactures(prev => prev.filter(x => x._id !== factureToDelete._id));
            setShowDeleteConfirm(false);
            setFactureToDelete(null);
            setShowDeleteSuccess(true);
        } catch (error) {
            console.error("Erreur :", error);
            setModalContent({
                type: 'error',
                title: 'Échec de la suppression',
                description: "Impossible de supprimer la facture."
            });
            setOpenSuccessModal(true);
            setTimeout(() => setOpenSuccessModal(false), 3000);
            setShowDeleteConfirm(false);
            setFactureToDelete(null);
        }
    };

    const closeDeleteSuccess = () => {
        setShowDeleteSuccess(false);
    };

    useEffect(() => {
        authFetch('http://localhost:5000/api/clients/commandes-services',{},logout)
            .then(res => res?.json())
            .then(data => setClients(data))
            .catch(err => console.error('Erreur de chargement:', err));

        authFetch('http://localhost:5000/api/factures',{},logout)
            .then(res => res?.json())
            .then(data => setFactures(data))
            .catch(err => console.error('Erreur de chargement:', err));
    }, []);

    return (
        <>
            <Header onglet="Facture" icon={getInitiales(user.name)}>
              <div className="px-4 sm:px-6 py-6">
                <div className="w-full mx-auto">
                    <div className="w-full">
                        <HeroSlider slides={[
                            { title: 'Factures Simplifiées', subtitle: "Créez et gérez vos factures en quelques clics." },
                            { title: 'Exports PDF', subtitle: 'Générez des PDF professionnels rapidement.' },
                            { title: 'Suivi & Historique', subtitle: 'Consultez l’historique et suivez les paiements.' }
                        ]} showButton={false} className="h-80" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-6">
                            {selectedCommande && selectedCommande.client && (
                                <ClientInformations
                                    name={selectedCommande.client.name}
                                    phone={selectedCommande.client.phone}
                                    email={selectedCommande.client.email}
                                    entreprise={selectedCommande.client.entreprise}
                                    adresse={selectedCommande.client.adresse}
                                />
                            )}
                            {selectedCommande && selectedCommande.commande && (
                                <CalculTaxe prixHT={selectedCommande.commande.price} onChange={setCalculs} isFactureExist={isFactureExist} calculs={facture ? facture.calculs : calculs} />
                            )}
                        </div>
                        <div className="space-y-6"> 
                            {selectedCommande && selectedCommande.commande && (
                                <FactureSettings onChange={setFactureSettings} isFactureExist={isFactureExist} initialValues={facture?.factureSettings} generatePDF={generatePDF} onToggleGeneratePDF={setGeneratePDF} />
                            )}                                               
                        </div>
                    </div>

                    {/* Liste fixe des factures */}
                    <section className="mt-10">
                        
                        {/* Search and Filters */}
                        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100 mb-6 rounded-t-2xl">
                            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-2xl font-bold text-navy">
                                        Liste Factures
                                    </h3>
                                </div>

                                <div className="flex flex-col lg:flex-row gap-4 w-full lg:w-auto">
                                    <div className="relative flex-grow lg:flex-grow-0">
                                        <input
                                            type="text"
                                            placeholder="Rechercher..."
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            className="w-full lg:w-64 pl-12 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-transparent shadow-sm"
                                        />
                                        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 flex items-center justify-center">
                                            <i className="ri-search-line text-gray-500 ri-sm"></i>
                                        </div>
                                    </div>

                                    <div className="relative flex-grow lg:flex-grow-0">
                                        <input
                                            type="date"
                                            value={selectedDate}
                                            onChange={(e) => setSelectedDate(e.target.value)}
                                            className="w-full lg:w-48 pl-12 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-transparent shadow-sm"
                                        />
                                        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 flex items-center justify-center">
                                            <i className="ri-calendar-line text-gray-500 ri-sm"></i>
                                        </div>
                                    </div>

                                    <div className="relative flex-grow lg:flex-grow-0">
                                        <button
                                            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                                            className="w-full lg:w-auto px-5 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center lg:justify-start space-x-2 bg-white shadow-sm"
                                        >
                                            <i className="ri-sort-desc text-gray-600"></i>
                                            <span className="text-gray-700 font-medium">
                                                Date {sortOrder === "asc" ? "↑ Croissant" : "↓ Décroissant"}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {sortedFactures.length === 0 ? (
                            <div className="text-center py-10 text-gray-600 bg-white rounded-2xl shadow-lg p-8">Aucune facture trouvée</div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {sortedFactures.map((f) => (
                                        <div key={f._id} className="bg-white border rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300">
                                            <div className="flex justify-between items-start mb-4">
                                                <h3 className="font-bold text-xl text-primary truncate">{f.id || "Facture"}</h3>
                                                <div className="bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full">
                                                    {f.createdAt ? new Date(f.createdAt).toLocaleDateString("fr-FR") : "—"}
                                                </div>
                                            </div>
                                            <p className="text-gray-700 font-semibold mb-2">Client : {getClientNameById(f.idClient)}</p>
                                            <p className="text-green-600 font-bold text-2xl mt-3">{Number(f.calculs?.priceTTC || 0).toFixed(2)} DH</p>
                                            <div className="flex flex-wrap gap-2 mt-6">
                                                <button
                                                    onClick={() => apercuFacture(f)}
                                                    className="flex-1 min-w-[120px] px-4 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all shadow-md flex items-center justify-center"
                                                >
                                                    <i className="ri-eye-line mr-2"></i> Aperçu
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteFacture(f)}
                                                    className="flex-1 min-w-[120px] px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all shadow-md flex items-center justify-center"
                                                >
                                                    <i className="ri-delete-bin-line mr-2"></i> Supprimer
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                            </div>
                        )}
                    </section>

                </div>
              </div>
            </Header>

            {selectedCommande && openPreview && (
                <FacturePreview
                    factureSettings={facture ? facture.factureSettings : factureSettings}
                    selectedCommande={selectedCommande}
                    calculs={facture ? facture.calculs : calculs}
                    autoGeneratePDF={save ? generatePDF : false}
                    onClose={() => setOpenPreview(false)}
                />
            )}

            {openDeleteModal && facture &&(
                <ConfirmationModal 
                    title="Confirmation de suppression"
                    description="Êtes-vous sûr de vouloir supprimer la facture de cette commande ? Toutes les données saisies seront perdues."
                    onClose={() => setOpenDeleteModal(false)}
                    onConfirm={handleDeleteFacture}
                />
            )}

            {openSuccessModal && (
                <SuccessModal
                    title={modalContent.title}
                    description={modalContent.description}
                    type={modalContent.type}
                />
            )}

            {showFacturePreview && previewFactureSettings && previewSelectedCommande && previewCalculs && (
                <FacturePreview
                    factureSettings={previewFactureSettings}
                    selectedCommande={previewSelectedCommande}
                    calculs={previewCalculs}
                    autoGeneratePDF={previewAutoGeneratePDF}
                    onClose={() => setShowFacturePreview(false)}
                />
            )}
            
            {/* Modal Confirmation Suppression */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
                        <div className="text-center">
                            <h3 className="text-xl font-bold text-navy mb-2">Confirmer la suppression</h3>
                            <p className="text-gray-700 mb-6">Voulez-vous vraiment supprimer la facture "{factureToDelete?.id || 'sans ID'}" ?</p>
                        </div>
                        <div className="flex justify-center gap-4">
                            <button 
                                onClick={() => {
                                    setShowDeleteConfirm(false);
                                    setFactureToDelete(null);
                                }}
                                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                            >
                                Non
                            </button>
                            <button 
                                onClick={confirmDeleteFacture}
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
                            <p className="text-gray-700 mb-6">La facture a été supprimée avec succès.</p>
                        </div>
                        <div className="mt-6">
                            <button onClick={closeDeleteSuccess} className="w-full px-4 py-2 bg-primary text-white rounded-lg">OK</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default FacturePage;