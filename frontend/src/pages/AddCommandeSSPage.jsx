import AddCommandeFooter from "../components/AddCommandeFooter";
import SecondHeader from "../components/SecondHeader";
import Assignation from "../components/Assignation";
import StaticMembre from "../components/StaticMembre";
import SelectedService from "../components/SelectedService";
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useCommande } from "../context/CommandeContext";
import { useNavigate } from "react-router-dom";
import SuccessCommandeModal from "../components/SuccessCommandeModal";
import CancelCommandeModal from "../components/CancelCommandeModal";
import DevisPreview from "../components/DevisPreview";
import CalculTaxe from "../components/CalculTaxe";
import { getInitiales, authFetch, formatDate } from "../utils";
import { useAuth } from "../context/AuthContext";

function getServiceSuffix(categories) {
  const norm = (s) => (s || '').toString().trim().toLowerCase();
  const mapped = categories.map(norm).filter(Boolean);
  const unique = Array.from(new Set(mapped));
  if (unique.length === 0) return 'X';
  if (unique.length > 1) return 'P';
  const c = unique[0];
  if (c.includes('dev web') || c.includes('web') || c.includes('développement')) return 'DV';
  if (c.includes('impression') || c.includes('print')) return 'I';
  if (c.includes('marketing digital') || c.includes('digital marketing')) return 'MD';
  if (c.includes('design graphique') || c.includes('graphique')) return 'DG';
  if (c.includes('video') || c.includes('animation')) return 'VA';
  if (c.includes('3d')) return 'D3';
  return 'S';
}

function AddCommandeSSPage() {
    const navigate = useNavigate();
    const { logout } = useAuth();

    const [membres, setMembres] = useState([]);
    const [search, setSearch] = useState("");
    const [memberFilter, setMemberFilter] = useState("all");

    const {selectedClient, setSelectedClient, selectedServices, selectedQuote, selectedMembresByService, setSelectedMembresByService, setQuantities, priceHT, generatePDF, setGeneratePDF,calculs, setCalculs} = useCommande();
    const [searchParams] = useSearchParams();
    const mode = searchParams.get('mode');

    const [ endClick, setEndClick ] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [currentMembre, setCurrentMembre] = useState(null);
    const [successModal, setSuccessModal] = useState(false);
    const [openCancelModal, setOpenCancelModal] = useState(false);
    const [openPreview, setOpenPreview] = useState(false);
    const [nextDevisId, setNextDevisId] = useState(null);
    const [idDevis, setIdDevis] = useState("");
    const [save, setSave] = useState(false);
    const [nextCmdId, setNextCmdId] = useState(null);
    const [idCmd, setIdCmd] = useState("");
    const [showAssignmentMatrix, setShowAssignmentMatrix] = useState(false);
  const [showServiceModifier, setShowServiceModifier] = useState(false);


    useEffect(() => {
        fetch("http://localhost:5000/api/next-id/devis")
        .then((res) => res.json())
        .then((data) => {
            setNextDevisId(data.devisId);
        })
        .catch((err) => {
            console.error("Erreur en récupérant l'ID du devis", err);
        });
    }, []);

    useEffect(() => {
        if(nextDevisId){
        const datePart = formatDate(new Date());
        const paddedOrder = String(nextDevisId).padStart(3, "0");
        const categories = (selectedServices || []).map(s => s.category);
        const suffix = getServiceSuffix(categories);
        const generatedId = `DV-${paddedOrder}-${datePart}-${suffix}`;

        setIdDevis(generatedId);
        }
    },[nextDevisId, selectedServices]);

    useEffect(() => {
        fetch("http://localhost:5000/api/next-id/commande")
        .then((res) => res.json())
        .then((data) => {
            setNextCmdId(data.commandeId);
        })
        .catch((err) => {
            console.error("Erreur en récupérant l'ID de la commande", err);
        });
    }, []);

    useEffect(() => {
        if(nextCmdId){
        const datePart = formatDate(new Date());
        const paddedOrder = String(nextCmdId).padStart(3, "0");
        const generatedId = `cmd-${paddedOrder}-${datePart}`;

        setIdCmd(generatedId);
        }
    },[nextCmdId, selectedServices]);

  const toggleServiceAssignment = (serviceId, membre) => {
    setSelectedMembresByService(prev => {
        const currentMembres = prev[serviceId] || [];
        const isAlreadyAssigned = currentMembres.some(m => m._id === membre._id);

        const updatedAssignments = isAlreadyAssigned
            ? currentMembres.filter(m => m._id !== membre._id)
            : [...currentMembres, membre];

        return {
            ...prev,
            [serviceId]: updatedAssignments
        };
    });
    };



    useEffect(() => {
        authFetch('http://localhost:5000/api/membres',{},logout)
            .then(res => {
                if(!res) return;
                return res.json();})
            .then(data => setMembres(data))
            .catch(err => console.error('Erreur de chargement:', err));
    }, []);

    const handleAnnuler = () => {
        setOpenCancelModal(true);
    }

    const handleTerminer = async () => {
    setEndClick(true);
    setSave(true);

    try {
        let devisId = null;

        // If we are in services-only mode, do NOT create or update any devis.
        if (mode === 'services') {
            console.log('Mode services: skipping devis creation/update');
        } else {
        // 1. HANDLE DEVIS (create new or update existing)
        if (selectedQuote) {
            // UPDATE EXISTING QUOTE STATUS TO ACCEPTED
            console.log('Updating existing quote status to accepted:', selectedQuote._id);
            const updateRes = await authFetch(`http://localhost:5000/api/devis/${selectedQuote._id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    status: 'accepted',
                    idCmd: idCmd // Link the order to the quote
                }),
            }, logout);

            if (updateRes && updateRes.ok) {
                devisId = selectedQuote._id;
                console.log('✅ Quote status updated to accepted');
            } else {
                console.warn('⚠️ Quote status update failed, continuing...');
                devisId = selectedQuote._id; // Still use the existing quote ID
            }
        } else {
            // CREATE NEW DEVIS
            const TVA = 20;
            const totalHT = parseFloat(priceHT || 0);
            const TVAAmount = (totalHT * TVA) / 100;
            const totalTTC = totalHT + TVAAmount;

            const devisPayload = {
                clientName: selectedClient.type === 'company' ? (selectedClient.entreprise || selectedClient.name || 'Client') : (selectedClient.name || selectedClient.entreprise || 'Client'),
                clientId: selectedClient._id || selectedClient.id,
                clientEmail: selectedClient.email,
                clientPhone: selectedClient.phone,
                services: selectedServices.map((s) => ({
                    id: s.id,
                    name: s.name || s.title || 'Service',
                    category: s.category,
                    quantity: s.quantity,
                    price: parseFloat(s.price) || 0,
                    subServices: (s.subServices || []).map((sub) => {
                        const n = typeof sub === 'object' ? (sub.title || sub.name || sub.code || '') : sub;
                        return { name: n, price: 0, quantity: 1 };
                    })
                })),
                totalHT,
                TVA,
                totalTTC,
                remise: 0,
                frais: 0,
            };

            console.log('Creating new devis:', devisPayload);
            const devisRes = await authFetch("http://localhost:5000/api/devis", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(devisPayload),
            }, logout);

            if (devisRes && devisRes.ok) {
                const savedDevis = await devisRes.json();
                devisId = savedDevis._id;
                console.log('✅ Devis created:', savedDevis);
            } else {
                console.warn('⚠️ Devis save failed, continuing...');
            }
        }
        }

        // 2. CREATE COMMANDE
        // Determine total price and ensure we save the TTC amount (HT + TVA +/- remise + frais)
        const rawHT = parseFloat(priceHT || 0);
        const tvaRate = (calculs && calculs.TVA) ? parseFloat(calculs.TVA) : 20;
        const tvaAmount = (rawHT * tvaRate) / 100;
        const computedTTC = rawHT + tvaAmount + (calculs?.frais || 0) - (calculs?.remise || 0);
        const priceTotalValue = (calculs && calculs.priceTTC) ? parseFloat(calculs.priceTTC) : computedTTC;
        // Store priceTotal as HT (base price) so other calculations treat it as HT
        const priceTotalToSave = Math.round((rawHT + Number.EPSILON) * 100) / 100;

        const commandeData = {
            clientId: selectedClient._id || selectedClient.id,
            clientName: selectedClient.type === 'company' ? (selectedClient.entreprise || selectedClient.name || 'Client') : (selectedClient.name || selectedClient.entreprise || 'Client'),
            clientCompany: selectedClient.entreprise || selectedClient.name || '',
            clientType: selectedClient.type || 'individual',
            devisId: devisId,
            serviceCategories: (selectedServices || []).map(s => s.category),
            assignationIds: [],
            status: "En attente",
            priceTotal: priceTotalToSave
        };

        console.log('Creating order with data:', commandeData);

        const commandeRes = await authFetch("http://localhost:5000/api/commandes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(commandeData)
        },logout);

        if(!commandeRes) {
            throw new Error('Failed to create order - no response from server');
        }

        if (!commandeRes.ok) {
            const errorData = await commandeRes.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(`Failed to create order: ${errorData.message}`);
        }

        const commande = await commandeRes.json();
        console.log('✅ Order created successfully:', commande);

        // 3. CREATE ASSIGNATIONS
        const assignationIds = [];

        for (const service of selectedServices) {
        const collaborateurs = (selectedMembresByService[service.id] || []).map(membre => ({
            collaborateurId: membre._id,
            name: membre.name,
            assignStatus: "En attente",
            type: membre.type
        }));

        const assignationData = {
            commandeId: commande._id,
            clientId: selectedClient._id || selectedClient.id,
            serviceId: service.id,
            serviceName: service.name,
            quantity: service.quantity,
            price: parseFloat(service.price)*service.quantity,
            globalStatus: "En attente",
            collaborateurs
        };

        console.log('Creating assignation for service:', service.name, assignationData);

        const res = await authFetch(`http://localhost:5000/api/assignations`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(assignationData)
        },logout);

        if(!res) {
            throw new Error(`Failed to create assignation for service ${service.name} - no response from server`);
        }

        if (!res.ok) {
            const errorData = await res.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(`Failed to create assignation for service ${service.name}: ${errorData.message}`);
        }

        const savedAssignation = await res.json();
        assignationIds.push(savedAssignation._id);
        console.log('✅ Assignation created:', savedAssignation._id);
        }

        // 4. UPDATE COMMANDE WITH ASSIGNATION IDS
        console.log('Updating order with assignation IDs:', assignationIds);

        const resp = await authFetch(`http://localhost:5000/api/commandes/${commande._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignationIds })
        },logout);

        if(!resp) {
            throw new Error('Failed to update order with assignations - no response from server');
        }

        if (!resp.ok) {
            const errorData = await resp.json().catch(() => ({ message: 'Unknown error' }));
            throw new Error(`Failed to update order with assignations: ${errorData.message}`);
        }

        console.log('✅ Order updated with assignations successfully');

        // Show success modal and cleanup
        setSuccessModal(true);

        // Nettoyage + redirection
        setTimeout(() => {
        setSuccessModal(false);
        setSave(false);
        setSelectedClient(null);
        setSelectedMembresByService({});
        setQuantities({});
        // Note: selectedQuote is managed in context and will be reset when navigating back to step 1
        navigate("/");
        }, 3000);

        if(generatePDF){
            setOpenPreview(true);
        }

    } catch (err) {
        console.error("Erreur lors de l'enregistrement :", err);
        // Hide loading states and show error
        setSave(false);
        setEndClick(false);
        alert(`Erreur lors de la création de la commande: ${err.message}`);
    }
    };


    const allServicesHaveMembres =
        selectedServices && selectedServices.length > 0 &&
        selectedServices.every(service =>
            selectedMembresByService && selectedMembresByService[service.id]?.length > 0);

    useEffect(() => {
        if ((!selectedClient || !selectedServices || selectedServices.length === 0 ) && !endClick) {
            navigate("/commande/étape-1");
        }
    }, [selectedClient, selectedServices, navigate, endClick]);


    return (
        <>
            <SecondHeader title="Création de Commande" description="Étape 2/2" onBack={() => navigate("/commande/étape-1")} />
            <main className="px-6 py-8 pb-32">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-8">
                            {/* Assignment Summary */}
                            {selectedServices.length > 0 && (
                                <div className="bg-white rounded-xl shadow-lg border border-primary/10 p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-lg font-bold text-navy flex items-center">
                                            <i className="ri-user-follow-line text-primary mr-2"></i>
                                            Assignation des Services
                                        </h3>
                                        <div className="flex items-center space-x-3">
                                            <button
                                                onClick={() => setShowServiceModifier(true)}
                                                className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors flex items-center space-x-1"
                                            >
                                                <i className="ri-edit-line"></i>
                                                <span>Modifier services</span>
                                            </button>
                                            <div className="text-right">
                                                <div className="text-2xl font-bold text-primary">
                                                    {(selectedServices || []).filter(service =>
                                                        selectedMembresByService && selectedMembresByService[service.id] && selectedMembresByService[service.id].length > 0
                                                    ).length}/{(selectedServices || []).length}
                                                </div>
                                                <div className="text-xs text-violet-deep">Services assignés</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        {(selectedServices || []).map(service => {
                                            const assignedCollaborators = selectedMembresByService && selectedMembresByService[service.id] ? selectedMembresByService[service.id] : [];
                                            const isFullyAssigned = assignedCollaborators.length > 0;

                                            return (
                                                <div key={service.id} className={`p-4 rounded-xl border-2 transition-all duration-200 ${
                                                    isFullyAssigned
                                                        ? 'border-green-200 bg-green-50'
                                                        : 'border-orange-200 bg-orange-50'
                                                }`}>
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1">
                                                            <div className="font-semibold text-navy mb-1">
                                                                {service.name}
                                                            </div>
                                                            <div className="text-sm text-violet-deep mb-2">
                                                                {(service.quantity || 0)} × {parseFloat(service.price || 0).toFixed(2)} DH
                                                                <span className="ml-2 font-medium text-primary">
                                                                    = {((service.quantity || 0) * parseFloat(service.price || 0)).toFixed(2)} DH
                                                                </span>
                                                            </div>

                                                            {/* Display sub-services if they exist */}
                                                            {service.subServices && service.subServices.length > 0 && (
                                                                <div className="mt-2">
                                                                    <div className="text-xs text-violet-deep font-medium mb-1">
                                                                        Sous-services inclus:
                                                                    </div>
                                                                    <div className="flex flex-wrap gap-1">
                                                                        {service.subServices.map((subService, idx) => (
                                                                            <span
                                                                                key={idx}
                                                                                className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20"
                                                                            >
                                                                                {subService.name || subService}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {/* Display service details/items if available */}
                                                            {service.details && service.details.length > 0 && (
                                                                <div className="mt-2">
                                                                    <div className="text-xs text-violet-deep font-medium mb-1">
                                                                        Détails:
                                                                    </div>
                                                                    <div className="text-xs text-violet-deep bg-white/50 rounded px-2 py-1">
                                                                        {service.details.join(" • ")}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="flex flex-wrap gap-2 justify-end items-center ml-4">
                                                            {assignedCollaborators.length > 0 ? (
                                                                assignedCollaborators.slice(0, 3).map(collaborateur => (
                                                                    <div key={collaborateur._id} className="flex items-center space-x-2 px-2 py-1 rounded-full bg-primary/10 border border-primary/20">
                                                                        <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md">
                                                                            {getInitiales(collaborateur.name)}
                                                                        </div>
                                                                        <span className="text-sm font-medium text-navy">
                                                                            {collaborateur.name}
                                                                        </span>
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <span className="text-sm text-orange-600 font-medium">
                                                                    Non assigné
                                                                </span>
                                                            )}
                                                            {assignedCollaborators.length > 3 && (
                                                                <span className="text-xs font-medium text-primary">
                                                                    +{assignedCollaborators.length - 3}
                                                                </span>
                                                            )}
                                                            <div className={`w-3 h-3 rounded-full ${
                                                                isFullyAssigned ? 'bg-green-500' : 'bg-orange-500'
                                                            }`}></div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className="mt-6 p-4 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-xl border border-primary/10">
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-violet-deep font-medium">
                                                Statut général
                                            </span>
                                            <span className={`font-bold ${
                                                (selectedServices || []).every(service =>
                                                    selectedMembresByService && selectedMembresByService[service.id] && selectedMembresByService[service.id].length > 0
                                                )
                                                    ? 'text-green-600'
                                                    : 'text-orange-600'
                                            }`}>
                                                {(selectedServices || []).filter(service =>
                                                    selectedMembresByService && selectedMembresByService[service.id] && selectedMembresByService[service.id].length > 0
                                                ).length === (selectedServices || []).length
                                                    ? 'Tous les services sont assignés'
                                                    : 'Certains services ne sont pas assignés'
                                                }
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Assignment Matrix Toggle */}
                            {selectedServices.length > 0 && (
                                <div className="bg-white rounded-xl shadow-lg border border-primary/10 p-6">
                                    <button
                                        onClick={() => setShowAssignmentMatrix(!showAssignmentMatrix)}
                                        className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-xl border border-primary/20 hover:border-primary/40 transition-all duration-200"
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                                                <i className="ri-grid-line text-primary"></i>
                                            </div>
                                            <div className="text-left">
                                                <div className="font-semibold text-navy">Matrice d'Assignation Détaillée</div>
                                                <div className="text-sm text-violet-deep">Vue complète des assignations</div>
                                            </div>
                                        </div>
                                        <i className={`ri-arrow-${showAssignmentMatrix ? 'up' : 'down'}-s-line text-primary text-xl transition-transform duration-200`}></i>
                                    </button>

                                    {showAssignmentMatrix && (
                                        <div className="mt-6 overflow-x-auto">
                                            <div className="min-w-full">
                                                {/* Header row */}
                                                <div className="grid grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-xl">
                                                    <div className="font-bold text-navy">Services</div>
                                                    <div className="font-bold text-navy col-span-3">Collaborateurs Assignés</div>
                                                </div>

                                                {/* Service rows */}
                                                {(selectedServices || []).map(service => {
                                                    const assignedCollaborators = selectedMembresByService && selectedMembresByService[service.id] ? selectedMembresByService[service.id] : [];

                                                    return (
                                                        <div key={service.id} className="grid grid-cols-4 gap-4 p-4 border border-primary/10 rounded-xl mb-3 bg-white hover:bg-primary/5 transition-colors">
                                                            <div className="flex items-start space-x-3">
                                                                <div className={`w-3 h-3 rounded-full mt-1 ${assignedCollaborators.length > 0 ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                                                                <div className="flex-1">
                                                                    <div className="font-semibold text-navy">{service.name}</div>
                                                                    <div className="text-sm text-violet-deep">
                                                                        {(service.quantity || 0)} × {parseFloat(service.price || 0).toFixed(2)} DH
                                                                    </div>

                                                                    {/* Display sub-services in matrix */}
                                                                    {service.subServices && service.subServices.length > 0 && (
                                                                        <div className="mt-2">
                                                                            <div className="text-xs text-violet-deep font-medium mb-1">
                                                                                Sous-services:
                                                                            </div>
                                                                            <div className="flex flex-wrap gap-1">
                                                                                {service.subServices.slice(0, 2).map((subService, idx) => (
                                                                                    <span
                                                                                        key={idx}
                                                                                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20"
                                                                                    >
                                                                                        {subService.name || subService}
                                                                                    </span>
                                                                                ))}
                                                                                {service.subServices.length > 2 && (
                                                                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                                                                        +{service.subServices.length - 2}
                                                                                    </span>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>

                                                            <div className="col-span-3">
                                                                {assignedCollaborators.length > 0 ? (
                                                                    <div className="flex flex-wrap gap-3">
                                                                        {assignedCollaborators.map(collaborateur => (
                                                                            <div key={collaborateur._id} className="flex items-center space-x-3">
                                                                                <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-bold shadow-md">
                                                                                    {getInitiales(collaborateur.name)}
                                                                                </div>
                                                                                <div>
                                                                                    <div className="font-semibold text-navy">{collaborateur.name}</div>
                                                                                    <div className="text-sm text-violet-deep">{collaborateur.type}</div>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                ) : (
                                                                    <div className="text-orange-600 font-medium italic">
                                                                        Aucun collaborateur assigné
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}

                                                {/* Summary row */}
                                                <div className="grid grid-cols-4 gap-4 p-4 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-xl border border-primary/20">
                                                    <div className="font-bold text-navy">
                                                        Résumé
                                                    </div>
                                                    <div className="col-span-3">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-violet-deep font-medium">
                                                                Collaborateurs actifs:
                                                            </span>
                                                            <span className="font-bold text-primary">
                                                                {new Set(
                                                                    Object.values(selectedMembresByService || {})
                                                                        .flat()
                                                                        .filter(m => m && m._id)
                                                                        .map(m => m._id)
                                                                ).size} collaborateur(s)
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center justify-between mt-2">
                                                            <span className="text-violet-deep font-medium">
                                                                Services assignés:
                                                            </span>
                                                            <span className="font-bold text-primary">
                                                                {(selectedServices || []).filter(service =>
                                                                    selectedMembresByService && selectedMembresByService[service.id] && selectedMembresByService[service.id].length > 0
                                                                ).length} / {(selectedServices || []).length}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            <div
                                className="bg-white rounded-lg shadow-sm border border-primary/10 p-6"
                            >
                                <Assignation searchValue={search} onSearchChange={setSearch}   memberFilter={memberFilter} setMemberFilter={setMemberFilter} />
                                <div
                                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                                    id="collaborateurs-grid"
                                >

                                    {membres
                                    .filter(membre => {
                                        const matchesSearch =
                                        membre.name.toLowerCase().includes(search.toLowerCase()) ||
                                        membre.type.toLowerCase().includes(search.toLowerCase()) ||
                                        membre.job.toLowerCase().includes(search.toLowerCase());

                                        // status field removed - no longer required
                                        // if (memberFilter === "online" && membre.status!="En ligne") return false;
                                        // if (memberFilter === "busy" && membre.status!="Occupé(e)") return false;
                                        // if (memberFilter === "offline" && membre.status!="Hors ligne") return false;

                                        return matchesSearch;
                                    })                                     
                                    .map(membre => {
                                        // Calculate assigned services for this member with error handling
                                        const assignedServices = (selectedServices || []).filter(service =>
                                            selectedMembresByService && selectedMembresByService[service.id]?.some(m => m._id === membre._id)
                                        );

                                        return (
                                            <StaticMembre
                                                key={membre._id}
                                                icon={getInitiales(membre.name)}
                                                name={membre.name}
                                                job={membre.job}
                                                status={membre.status}
                                                type={membre.type}
                                                isSelected={selectedMembresByService && Object.values(selectedMembresByService).flat().some(m => m && m._id === membre._id)}
                                                assignedServices={assignedServices}
                                                totalServices={selectedServices.length}
                                                onSelect={() => {
                                                    if (!selectedServices || selectedServices.length === 0) return;

                                                    if (selectedServices.length === 1) {
                                                        // assignation directe - only one service, assign to this collaborator
                                                        const seulService = selectedServices[0];
                                                        toggleServiceAssignment(seulService.id, membre);
                                                    } else if (selectedServices.length > 1) {
                                                        // ouvrir le modal - multiple services, let user choose which ones to assign
                                                        setCurrentMembre(membre);
                                                        setModalOpen(true);
                                                    }
                                                }}
                                            />
                                        );
                                    })}

                                    {modalOpen && currentMembre && selectedServices && (
                                        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                                            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
                                                {/* Header */}
                                                <div className="bg-gradient-to-r from-primary/10 to-secondary/10 px-8 py-6 border-b border-primary/10">
                                                    <div className="flex justify-between items-center">
                                                        <div className="flex items-center space-x-4">
                                                            <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-bold">
                                                                {getInitiales(currentMembre?.name || 'User')}
                                                            </div>
                                                            <div>
                                                                <h3 className="text-xl font-bold text-navy">
                                                                    Assigner {currentMembre?.name || 'Collaborateur'}
                                                                </h3>
                                                                <p className="text-sm text-violet-deep">
                                                                    Sélectionnez les services à assigner
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            onClick={() => {
                                                                setModalOpen(false);
                                                                setCurrentMembre(null);
                                                            }}
                                                            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                                                        >
                                                            <i className="ri-close-line text-xl text-gray-500"></i>
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Content */}
                                                <div className="px-8 py-6 max-h-96 overflow-y-auto">
                                                    <div className="space-y-4">
                                                        {selectedServices.map(service => {
                                                            const assignedCollaborators = selectedMembresByService && selectedMembresByService[service.id] ? selectedMembresByService[service.id] : [];
                                                            const isAssignedToCurrent = assignedCollaborators.some(collaborateur => collaborateur._id === currentMembre?._id);

                                                            return (
                                                                <label
                                                                    key={service.id}
                                                                    className={`group flex items-start gap-4 p-4 rounded-xl border-2 transition-all duration-200 ${
                                                                        isAssignedToCurrent
                                                                            ? 'border-primary bg-gradient-to-r from-primary/10 to-primary/5 shadow-md'
                                                                            : 'border-primary/20 hover:border-primary/40 hover:bg-primary/5 cursor-pointer'
                                                                    }`}
                                                                >
                                                                    <div className={`relative w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all mt-1 ${
                                                                        isAssignedToCurrent
                                                                            ? 'border-primary bg-primary'
                                                                            : 'border-primary/40 group-hover:border-primary'
                                                                    }`}>
                                                                        <input
                                                                            type="checkbox"
                                                                            checked={isAssignedToCurrent}
                                                                            onChange={() => toggleServiceAssignment(service.id, currentMembre)}
                                                                            className="absolute opacity-0 w-full h-full cursor-pointer"
                                                                        />
                                                                        {isAssignedToCurrent && (
                                                                            <i className="ri-check-line text-white text-sm"></i>
                                                                        )}
                                                                    </div>

                                                                    <div className="flex-1">
                                                                        <div className={`font-semibold transition-colors ${
                                                                            isAssignedToCurrent
                                                                                ? 'text-primary'
                                                                                : 'text-navy group-hover:text-primary'
                                                                        }`}>
                                                                            {service.name || 'Service'}
                                                                            {assignedCollaborators.length > 0 && !isAssignedToCurrent && (
                                                                                <span className="ml-2 text-xs font-normal text-primary">
                                                                                    ({assignedCollaborators.length} collaborateur(s) déjà assigné(s))
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                        <div className="text-sm text-violet-deep mb-2">
                                                                            {service.quantity} × {parseFloat(service.price).toFixed(2)} DH
                                                                            <span className="ml-2 font-medium text-primary">
                                                                                = {(service.quantity * parseFloat(service.price)).toFixed(2)} DH
                                                                            </span>
                                                                        </div>

                                                                        {/* Display sub-services in assignment modal */}
                                                                        {service.subServices && service.subServices.length > 0 && (
                                                                            <div className="mb-2">
                                                                                <div className="text-xs text-violet-deep font-medium mb-1">
                                                                                    Sous-services inclus:
                                                                                </div>
                                                                                <div className="flex flex-wrap gap-1">
                                                                                    {service.subServices.map((subService, idx) => (
                                                                                        <span
                                                                                            key={idx}
                                                                                            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-white/50 text-primary border border-primary/20"
                                                                                        >
                                                                                            {subService.name || subService}
                                                                                        </span>
                                                                                    ))}
                                                                                </div>
                                                                            </div>
                                                                        )}

                                                                        {/* Display service details if available */}
                                                                        {service.details && service.details.length > 0 && (
                                                                            <div className="text-xs text-violet-deep bg-white/50 rounded px-2 py-1">
                                                                                {service.details.join(" • ")}
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    {assignedCollaborators.length > 0 && (
                                                                        <div className="flex -space-x-2 flex-shrink-0">
                                                                            {assignedCollaborators.slice(0, 3).map(collaborateur => (
                                                                                <div key={collaborateur._id} className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center border border-white">
                                                                                    <span className="text-xs font-bold text-green-700">
                                                                                        {getInitiales(collaborateur.name)}
                                                                                    </span>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    )}
                                                                </label>
                                                            );
                                                        })}
                                                    </div>

                                                    {/* Summary */}
                                                    <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
                                                        <div className="flex items-center justify-between">
                                                            <span className="text-sm font-medium text-violet-deep">
                                                                Services assignés
                                                            </span>
                                                            <span className="text-lg font-bold text-primary">
                                                                {selectedServices.filter(service =>
                                                                    selectedMembresByService && selectedMembresByService[service.id]?.some(m => m._id === currentMembre?._id)
                                                                ).length} / {(selectedServices || []).length}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Footer */}
                                                <div className="px-8 py-4 bg-gray-50 border-t border-gray-200 flex justify-end space-x-3">
                                                    <button
                                                        onClick={() => {
                                                            setModalOpen(false);
                                                            setCurrentMembre(null);
                                                        }}
                                                        className="px-6 py-2 border border-primary/20 text-violet-deep rounded-lg font-medium hover:bg-primary/5 transition-colors"
                                                    >
                                                        Fermer
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {successModal && (
                                        <SuccessCommandeModal />                                       
                                    )}

                                    {openCancelModal && (
                                        <CancelCommandeModal onClose={()=> setOpenCancelModal(false)} onConfirm={()=> {setOpenCancelModal(false); navigate("/");}}/>
                                    )}                                    

                                </div>                                
                            </div>
                        </div>
                        <SelectedService selectedServices={selectedServices} onPreview={()=>{if(selectedClient && selectedServices) setOpenPreview(true)}} generatePDF={generatePDF} onToggleGeneratePDF={setGeneratePDF} />
                        <div className="lg:col-span-2">
                        <CalculTaxe prixHT={priceHT} onChange={setCalculs} calculs={calculs} />
                        </div>
                    </div>
                </div>             
            </main>

            {selectedClient && selectedServices && openPreview && (
                <DevisPreview  selectedClient={selectedClient} selectedServices={selectedServices} prixHT={priceHT} onClose={()=>setOpenPreview(false)} calculs={calculs} idDevis={idDevis} autoGeneratePDF={save ? generatePDF : false} idCmd={idCmd} secondStep={true} />
            )}            

            <AddCommandeFooter buttonText="Terminer" disabled={!allServicesHaveMembres} onNext={handleTerminer}  onCancel={handleAnnuler} successModal={successModal} />

            {/* Service Modifier Modal */}
            {showServiceModifier && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <h2 className="text-xl font-bold text-navy">Modifier les services sélectionnés</h2>
                                <button
                                    onClick={() => setShowServiceModifier(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <i className="ri-close-line text-2xl"></i>
                                </button>
                            </div>
                        </div>

                        <div className="px-6 py-4 max-h-96 overflow-y-auto">
                            <div className="space-y-3">
                                {(selectedServices || []).map((service, index) => (
                                    <div key={service.id || index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                                        <div className="flex-1">
                                            <div className="font-medium text-navy">{service.name}</div>
                                            <div className="text-sm text-gray-600">
                                                Prix: {parseFloat(service.price || 0).toFixed(2)} DH
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <div className="text-sm text-gray-600">
                                                Qté: 1
                                            </div>
                                            <button
                                                onClick={() => {
                                                    // For now, just show alert - full implementation would update context
                                                    alert('Fonctionnalité de suppression à implémenter');
                                                }}
                                                className="text-red-600 hover:text-red-800 p-1"
                                            >
                                                <i className="ri-delete-bin-line text-lg"></i>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {(!selectedServices || selectedServices.length === 0) && (
                                <div className="text-center py-8 text-gray-500">
                                    Aucun service sélectionné
                                </div>
                            )}
                        </div>

                        <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                            <button
                                onClick={() => setShowServiceModifier(false)}
                                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={() => {
                                    setShowServiceModifier(false);
                                    // This would save changes to context
                                }}
                                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary"
                            >
                                Enregistrer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
export default AddCommandeSSPage;
