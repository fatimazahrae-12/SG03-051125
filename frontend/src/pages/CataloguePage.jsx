import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import AddServiceModal from "../components/AddServiceModal.jsx";
import SuccessModal from "../components/SuccessModal.jsx";
import { authFetch } from "../utils/authFetch";
import PrepareDevisFlow from "../components/PrepareDevisFlow";
import EnhancedServiceSelector from "../components/EnhancedServiceSelector";
import { jsPDF } from "jspdf";
import { useAuth } from "../context/AuthContext";
import { getInitiales } from "../utils";
import HeroSlider from "../components/HeroSlider";

function CataloguePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [showPrepareDevis, setShowPrepareDevis] = useState(false);
  const [addServiceModal, setAddServiceModal] = useState(false);
  const [services, setServices] = useState([]);
  const [packs, setPacks] = useState([]);
  const [activeTab, setActiveTab] = useState('All'); // 'All' | 'Services' | 'Packs'
  const [selectedService, setSelectedService] = useState(null);
  const [showServiceActions, setShowServiceActions] = useState(false);
  const [serviceToEdit, setServiceToEdit] = useState(null);
  const [showAddPack, setShowAddPack] = useState(false);
  const [packName, setPackName] = useState("");
  const [packDescription, setPackDescription] = useState("");
  const [selectedPackItems, setSelectedPackItems] = useState([]);
  const [packAdjustment, setPackAdjustment] = useState(0);
  
  const [createdPacks, setCreatedPacks] = useState([]);
  const [showSelector, setShowSelector] = useState(false);

  // Pack management states
  const [selectedPack, setSelectedPack] = useState(null);
  const [showPackDetails, setShowPackDetails] = useState(false);
  const [showEditPack, setShowEditPack] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [packToDelete, setPackToDelete] = useState(null);
  const [serviceToDelete, setServiceToDelete] = useState(null);
  const [showServiceDeleteConfirm, setShowServiceDeleteConfirm] = useState(false);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [showAddSuccess, setShowAddSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [editPackData, setEditPackData] = useState({
    name: '',
    description: '',
    services: [],
    basePrice: 0
  });

  const categories = [
    { id: 1, name: "Vidéo & Animation", icon: "🎬", path: "/catalogue/video-animation" },
    { id: 2, name: "Développement Web", icon: "💻", path: "/catalogue/DevWeb" },
    { id: 4, name: "Impression", icon: "🖨️", path: "/catalogue/impression" },
    { id: 5, name: "Modélisation 3D & Aménagement Intérieur", icon: "🏠", path: "/catalogue/Design3D" },
    { id: 6, name: "Design Graphique", icon: "🎨", path: "/catalogue/DesignGraphique" },
    { id: 7, name: "Marketing Digital", icon: "📢", path: "/catalogue/MarketingDigital" },
  ];

  // Helper function to get status display info
  const getStatusInfo = (status) => {
    switch (status) {
      case 'draft':
        return {
          label: 'Brouillon',
          color: 'bg-gray-100 text-gray-800',
          icon: '📝'
        };
      case 'sent':
        return {
          label: 'Envoyé',
          color: 'bg-blue-100 text-blue-800',
          icon: '📤'
        };
      case 'accepted':
        return {
          label: 'Validé',
          color: 'bg-green-100 text-green-800',
          icon: '✅'
        };
      case 'rejected':
        return {
          label: 'Rejeté',
          color: 'bg-red-100 text-red-800',
          icon: '❌'
        };
      default:
        return {
          label: 'En attente',
          color: 'bg-yellow-100 text-yellow-800',
          icon: '⏳'
        };
    }
  };

  // Handle edit devis
  const handleValiderPack = async () => {
  if (!packName || selectedPackItems.length === 0) {
    alert("Veuillez saisir un nom et sélectionner au moins un service.");
    return;
  }

  // Prepare pack data according to your schema
  const newPack = {
    name: packName,
    description: packDescription,
    services: selectedPackItems.map((item) => ({
      serviceId: item.serviceId,
      name: item.name,
      price: Number(item.price),
      quantity: Number(item.quantity)
    })),
    basePrice: Number((getPackTotal() + packAdjustment).toFixed(2)),
  };

  try {
    const res = await authFetch("http://localhost:5000/api/packs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPack),
    }, logout);

    if (!res) {
      alert("Session expirée. Veuillez vous reconnecter.");
      return;
    }

    // Handle response
    if (typeof res === 'object') {
      // JSON response
      const data = res;
      
      // Add the pack to state
      setPacks((prev) => [...prev, { ...data, id: data._id || data.id }]);
      
      // Reset form
      setPackName("");
      setPackDescription("");
      setSelectedPackItems([]);
      setPackAdjustment(0);
      setShowAddPack(false);

      // Show success message
      setSuccessMessage(`Pack "${data.name}" créé avec succès`);
      setShowAddSuccess(true);
      
    } else {
      // Non-JSON response (shouldn't happen, but handle it)
      console.error("Non-JSON response:", res);
      alert("Réponse inattendue du serveur");
    }
    
  } catch (error) {
    console.error("Erreur lors de la création du pack:", error);
    alert("Erreur: " + error.message);
  }
};
  // In CataloguePage.jsx, for testing only
const testCreatePack = async () => {
  const newPack = {
    name: packName,
    description: packDescription,
    services: selectedPackItems.map(item => ({
      serviceId: item.serviceId,
      name: item.name,
      price: Number(item.price),
      quantity: Number(item.quantity)
    })),
    basePrice: Number((getPackTotal() + packAdjustment).toFixed(2)),
  };

  try {
    // Try without authFetch first
    const response = await fetch("http://localhost:5000/api/packs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newPack),
    });

    console.log("Response status:", response.status);
    console.log("Response headers:", Object.fromEntries(response.headers.entries()));
    
    const text = await response.text();
    console.log("Response text:", text.substring(0, 200)); // First 200 chars
    
    // Try to parse as JSON
    try {
      const data = JSON.parse(text);
      console.log("Parsed data:", data);
    } catch (e) {
      console.error("Failed to parse as JSON:", e.message);
    }
    
  } catch (error) {
    console.error("Fetch error:", error);
  }
};

  const ajouterService = async (service) => {
    try {
      const res = await authFetch("http://localhost:5000/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(service),
      }, logout);
      if (!res) {
        alert("Action non autorisée ou session expirée. Veuillez vous reconnecter.");
        return;
      }
      const newService = await res.json();
      if (!res.ok) {
        alert(newService.message || "Erreur lors de la création du service");
        return;
      }

      setServices((prev) => [...prev, { ...newService, id: newService?._id }]);

      setSuccessMessage(`Service "${newService?.name || "inconnu"}" ajouté avec succès`);
      setShowAddSuccess(true);
      setAddServiceModal(false);
    } catch (error) {
      alert("Erreur : " + error.message);
    }
  };

  const modifierService = async (service) => {
    try {
      const res = await authFetch(`http://localhost:5000/api/services/${service.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(service),
      }, logout);
      if (!res) return;
      const modifie = await res.json();
      if (!res.ok) {
        alert(modifie.message || "Erreur lors de la modification du service");
        return;
      }
      setServices((prev) => prev.map((m) => (m._id === modifie._id ? modifie : m)));

      const success = document.createElement("div");
      success.className = "fixed top-4 right-4 bg-green-100 text-green-800 px-6 py-3 rounded-lg shadow-lg";
      success.innerText = `Service "${modifie?.name || "inconnu"}" modifié avec succès`;
      document.body.appendChild(success);
      setTimeout(() => success.remove(), 3000);
      setServiceToEdit(null);
    } catch (error) {
      alert("Erreur : " + error.message);
    }
  };

  const supprimerService = async (id) => {
    const service = services.find((s) => s._id === id || s.id === id);
    setServiceToDelete({id, service});
    setShowServiceDeleteConfirm(true);
  };

  const confirmDeleteService = async () => {
    if (!serviceToDelete) return;
    
    try {
      const response = await authFetch(`http://localhost:5000/api/services/${serviceToDelete.id}`, { method: "DELETE" }, logout);
      if (!response) return;
      const result = await response.json();
      if (!response.ok) {
        alert(result.message || "Erreur lors de la suppression du service");
        setShowServiceDeleteConfirm(false);
        setServiceToDelete(null);
        return;
      }
      setServices((prev) => prev.filter((s) => s._id !== serviceToDelete.id && s.id !== serviceToDelete.id));
      setShowServiceDeleteConfirm(false);
      setServiceToDelete(null);
      setShowDeleteSuccess(true);
      setShowServiceActions(false);
      setSelectedService(null);
    } catch (error) {
      alert("Erreur : " + error.message);
      setShowServiceDeleteConfirm(false);
      setServiceToDelete(null);
    }
  };

  const closeDeleteSuccess = () => {
    setShowDeleteSuccess(false);
  };

  const handleOpenServiceActions = (svc) => {
    setSelectedService(svc);
    setShowServiceActions(true);
  };

  // Pack management functions
  const handlePackDetail = (pack) => {
    setSelectedPack(pack);
    setShowPackDetails(true);
  };

  const handlePackEdit = (pack) => {
    setEditPackData({
      name: pack.name || '',
      description: pack.description || '',
      services: pack.services || [],
      basePrice: pack.basePrice || pack.price || 0
    });
    setSelectedPack(pack);
    setShowEditPack(true);
  };

  const handlePackDelete = (pack) => {
    setPackToDelete(pack);
    setShowDeleteConfirm(true);
  };

  const confirmDeletePack = async () => {
    if (!packToDelete) return;

    try {
      const response = await authFetch(`http://localhost:5000/api/packs/${packToDelete._id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Remove pack from state
        setPacks(prev => prev.filter(p => p._id !== packToDelete._id));
        // Show success message
        const success = document.createElement("div");
        success.className = "fixed top-4 right-4 bg-green-100 text-green-800 px-6 py-3 rounded-lg shadow-lg z-50";
        success.innerText = `Pack "${packToDelete.name}" supprimé avec succès`;
        document.body.appendChild(success);
        setTimeout(() => success.remove(), 3000);
      } else {
        alert('Erreur lors de la suppression du pack');
      }
    } catch (error) {
      console.error('Error deleting pack:', error);
      alert('Erreur lors de la suppression du pack');
    }

    setShowDeleteConfirm(false);
    setPackToDelete(null);
  };

  const handleSavePack = async () => {
    if (!selectedPack) return;

    try {
      const response = await authFetch(`http://localhost:5000/api/packs/${selectedPack._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editPackData),
      });

      if (response.ok) {
        const updatedPack = await response.json();
        // Update pack in state
        setPacks(prev => prev.map(p => p._id === selectedPack._id ? updatedPack : p));
        // Show success message
        const success = document.createElement("div");
        success.className = "fixed top-4 right-4 bg-green-100 text-green-800 px-6 py-3 rounded-lg shadow-lg z-50";
        success.innerText = `Pack "${updatedPack.name}" modifié avec succès`;
        document.body.appendChild(success);
        setTimeout(() => success.remove(), 3000);
      } else {
        alert('Erreur lors de la modification du pack');
      }
    } catch (error) {
      console.error('Error updating pack:', error);
      alert('Erreur lors de la modification du pack');
    }

    setShowEditPack(false);
    setSelectedPack(null);
  };

  

  const handleServicesSelected = (services) => {
    const items = (services || []).map((s) => ({
      serviceId: s.packId || s.id,
      name: s.name,
      price: Number(s.price || 0),
      quantity: Number(s.quantity || 1),
    }));
    setSelectedPackItems(items);
    setShowSelector(false);
  };

  const updatePackItemQty = (serviceId, qty) => {
    const q = Math.max(1, parseInt(qty) || 1);
    setSelectedPackItems((prev) => prev.map((it) => it.serviceId === serviceId ? { ...it, quantity: q } : it));
  };

  const removePackItem = (serviceId) => {
    setSelectedPackItems((prev) => prev.filter((it) => it.serviceId !== serviceId));
  };

  const getPackTotal = () => {
    return selectedPackItems.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
      0
    );
  };

  

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await authFetch("http://localhost:5000/api/services", { method: "GET" }, logout);
        if (!res) return;
        const data = await res.json();
        setServices(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Erreur de chargement des services:", err);
      }
    };
    fetchServices();
    // fetch packs
    const fetchPacks = async () => {
      try {
        const res = await authFetch("http://localhost:5000/api/packs", { method: "GET" }, logout);
        if (!res) return;
        const data = await res.json();
        setPacks(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Erreur de chargement des packs:", err);
      }
    };
    fetchPacks();
  }, []);

  // Fonction pour générer et télécharger le PDF (kept for packs/previews)

  

  

  return (
    <div className="min-h-screen bg-white">
      <Header onglet="Catalogue" icon={getInitiales(user?.name || 'User')}>
        <div className="px-4 sm:px-6 py-6">
          <HeroSlider 
            slides={[
              { title: 'Catalogue de Services', subtitle: "Découvrez notre gamme complète de services et packs professionnels." },
              { title: 'Solutions Complètes', subtitle: 'Des packs et services sur mesure pour répondre à vos besoins.' },
              { title: 'Gestion et Organisation', subtitle: "Créez, gérez et organisez vos services et packs en toute simplicité." }
            ]} 
            className="h-80"
            ctaButtons={[
              {
                text: "Ajouter Service",
                icon: "ri-add-box-line",
                onClick: () => setAddServiceModal(true)
              },
              {
                text: "Ajouter Pack",
                icon: "ri-add-circle-line",
                onClick: () => setShowAddPack(true)
              }
            ]}
          />
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 text-center sm:text-left">
            Catalogue des Services
          </h1>

          <div className="flex flex-wrap gap-3 w-full sm:w-auto">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setActiveTab('All')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'All' ? 'bg-gradient-to-r from-purple-main to-purple-main text-white shadow-md' : 'bg-white text-purple-main border border-purple-100 hover:bg-purple-50'}`}
              >
                Tous
              </button>
              <button
                onClick={() => setActiveTab('Services')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'Services' ? 'bg-gradient-to-r from-purple-main to-purple-main text-white shadow-md' : 'bg-white text-purple-main border border-purple-100 hover:bg-purple-50'}`}
              >
                Services
              </button>
              <button
                onClick={() => setActiveTab('Packs')}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'Packs' ? 'bg-gradient-to-r from-purple-main to-purple-main text-white shadow-md' : 'bg-white text-purple-main border border-purple-100 hover:bg-purple-50'}`}
              >
                Packs
              </button>
            </div>


          </div>
        </div>

        {showAddPack && (
          <div className="mt-6 bg-white rounded-xl p-6 border border-gray-200">
            <h2 className="text-2xl font-bold mb-4">Créer un Pack</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nom du Pack</label>
                  <input
                    type="text"
                    value={packName}
                    onChange={(e) => setPackName(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Ex: Pack Starter"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <input
                    type="text"
                    value={packDescription}
                    onChange={(e) => setPackDescription(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                    placeholder="Ex: Idéal pour démarrer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contenu du Pack (services)</label>
                {selectedPackItems.length === 0 ? (
                  <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <div className="text-gray-700">Aucun service sélectionné. Choisissez d'abord les services principaux.</div>
                    <button
                      onClick={() => setShowSelector(true)}
                      className="px-4 py-2 bg-purple-main hover:bg-purple-dark text-white rounded-lg"
                    >
                      Choisir les services
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex justify-end">
                      <button
                        onClick={() => setShowSelector(true)}
                        className="px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                      >
                        Modifier la sélection
                      </button>
                    </div>
                    {selectedPackItems.map((it) => (
                      <div key={it.serviceId} className="flex items-center justify-between border border-gray-200 rounded-lg p-3 bg-white">
                        <div>
                          <div className="font-medium text-navy">{it.name}</div>
                          <div className="text-sm text-gray-600">{Number(it.price).toFixed(2)} DH</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <label className="text-sm text-gray-700">Qté</label>
                          <input
                            type="number"
                            min="1"
                            value={it.quantity}
                            onChange={(e) => updatePackItemQty(it.serviceId, e.target.value)}
                            className="w-20 px-2 py-1 border border-gray-300 rounded"
                          />
                          <button
                            onClick={() => removePackItem(it.serviceId)}
                            className="px-3 py-1 text-red-600 hover:text-red-800"
                          >
                            Supprimer
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {createdPacks.length > 0 && (
                <div className="mt-6">
                  <div className="flex items-center gap-2 mb-3">
                    <i className="ri-archive-line text-primary"></i>
                    <span className="font-semibold text-navy">Packs créés</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {createdPacks.map((pack, i) => (
                      <div key={i} className="border border-gray-200 rounded-lg p-4 bg-white">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="font-bold text-primary">{pack.title}</div>
                            {pack.description && (
                              <div className="text-sm text-gray-600">{pack.description}</div>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-gray-500">Total</div>
                            <div className="text-lg font-semibold text-green-600">{pack.basePrice.toFixed(2)} DH</div>
                          </div>
                        </div>
                        {Array.isArray(pack.details) && pack.details.length > 0 && (
                          <ul className="text-sm text-gray-700 list-disc ml-4">
                            {pack.details.slice(0, 6).map((d, idx) => (
                              <li key={idx}>{d}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <div className="text-sm text-gray-700 mb-1">Total des services</div>
                  <div className="px-3 py-2 border border-gray-300 rounded-lg font-semibold">{getPackTotal().toFixed(2)} DH</div>
                </div>
                <div>
                  <div className="text-sm text-gray-700 mb-1">Ajustement du total</div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setPackAdjustment((a) => a - 1)} className="px-3 py-2 bg-gray-200 rounded hover:bg-gray-300">−1</button>
                    <button onClick={() => setPackAdjustment((a) => a + 1)} className="px-3 py-2 bg-gray-200 rounded hover:bg-gray-300">+1</button>
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-700 mb-1">Total final</div>
                  <input
                    type="number"
                    value={(getPackTotal() + packAdjustment).toFixed(2)}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value || '0');
                      const base = getPackTotal();
                      setPackAdjustment(val - base);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between mt-4">
                <div className="text-lg font-bold text-navy">Total: {(getPackTotal() + packAdjustment).toFixed(2)} DH</div>
                <div className="flex gap-2">
                  <button
  onClick={async () => {
    console.log("Creating pack with:", {
      name: packName,
      items: selectedPackItems,
      total: getPackTotal() + packAdjustment
    });
    
    // Call the fixed function
    await handleValiderPack();
  }}
  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary"
>
  Valider le Pack
</button>
                  <button
                    onClick={() => { setShowAddPack(false); setPackName(""); setPackDescription(""); setSelectedPackItems([]); setPackAdjustment(0); }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Catalogue Grid: Services first, Packs below */}
        { (activeTab === 'All' || activeTab === 'Services') && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Services</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {services
                .filter((svc) => {
                  const categoryNames = categories.map((c) => c.name.toLowerCase());
                  const svcName = (svc.name || "").toLowerCase();
                  return !categoryNames.includes(svcName);
                })
                .map((svc) => (
                <div
                  key={svc._id || svc.id}
                  className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 flex flex-col items-start hover:shadow-2xl transition-transform duration-300 hover:scale-[1.02] cursor-pointer"
                  onClick={() => handleOpenServiceActions(svc)}
                >
                  <div className="w-full flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{svc.icon || '📦'}</span>
                      <div>
                        <div className="font-semibold text-lg text-gray-800">{svc.name}</div>
                        {svc.description && <div className="text-sm text-gray-600">{svc.description}</div>}
                      </div>
                    </div>
                    <div className="text-right font-bold text-purple-main">{(svc.price || svc.basePrice || 0).toFixed(2)} DH</div>
                  </div>
                </div>
              ))}

              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 flex flex-col items-center cursor-pointer hover:shadow-2xl transition-transform duration-300 hover:scale-[1.02]"
                  onClick={() => navigate(cat.path)}
                >
                  <span className="text-5xl mb-2">{cat.icon}</span>
                  <span className="font-semibold text-xl text-center text-gray-800">{cat.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        { (activeTab === 'All' || activeTab === 'Packs') && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold mb-4">Packs</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {packs && packs.length > 0 ? packs.map((pack) => {
                const serviceCount = Array.isArray(pack.services) ? pack.services.length : 0;
                const totalPrice = (Array.isArray(pack.services) ? pack.services.reduce((s, sv) => {
                  const p = parseFloat(sv.price || sv.basePrice || 0) || 0;
                  return s + p;
                }, 0) : 0);

                return (
                  <div key={pack._id} className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 transition-all duration-300 hover:shadow-2xl hover:scale-[1.02]">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="font-bold text-xl text-gray-800">{pack.name}</h3>
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-purple-50 text-purple-dark text-xs font-bold">
                            {serviceCount}
                          </span>
                        </div>
                        {pack.description && (
                          <p className="text-gray-600 mb-4">{pack.description}</p>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-purple-main font-bold text-2xl">{totalPrice.toFixed(2)} DH</span>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2 min-w-[120px]">
                        <button
                          onClick={() => handlePackDetail(pack)}
                          className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md flex items-center justify-center"
                        >
                          <i className="ri-eye-line mr-2"></i> Détail
                        </button>
                        <button
                          onClick={() => handlePackEdit(pack)}
                          className="w-full px-4 py-2 bg-gradient-to-r from-purple-main to-purple-main text-white rounded-lg hover:from-purple-dark hover:to-purple-dark transition-all shadow-md flex items-center justify-center"
                        >
                          <i className="ri-edit-line mr-2"></i> Modifier
                        </button>
                        <button
                          onClick={() => handlePackDelete(pack)}
                          className="w-full px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all shadow-md flex items-center justify-center"
                        >
                          <i className="ri-delete-bin-line mr-2"></i> Supprimer
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }) : (
                <div className="text-gray-500 text-center py-8">Aucun pack disponible</div>
              )}
            </div>
          </div>
        )}
      </div>
    </Header>

    {/* Modal Préparer un devis */}
      {showPrepareDevis && (
        <PrepareDevisFlow onClose={() => setShowPrepareDevis(false)} />
      )}

      

      {addServiceModal && (
        <AddServiceModal
          onSubmit={ajouterService}
          onClose={() => setAddServiceModal(false)}
        />
      )}

      {serviceToEdit && (
        <AddServiceModal
          initialData={serviceToEdit}
          onSubmit={modifierService}
          onClose={() => setServiceToEdit(null)}
        />
      )}

      {showServiceActions && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{selectedService.name}</h2>
              <button onClick={() => { setShowServiceActions(false); setSelectedService(null); }} className="text-gray-500 hover:text-gray-700 text-xl">✕</button>
            </div>
            <div className="space-y-3">
              <button
                onClick={() => { setServiceToEdit(selectedService); setShowServiceActions(false); }}
                className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
              >
                Modifier
              </button>
              <button
                onClick={() => supprimerService(selectedService._id || selectedService.id)}
                className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}


      
      {showSelector && (
        <EnhancedServiceSelector
          onClose={() => setShowSelector(false)}
          onServicesSelected={handleServicesSelected}
        />
      )}

      {/* Pack Details Modal */}
      {showPackDetails && selectedPack && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-auto max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-navy">{selectedPack.name}</h2>
              <button
                onClick={() => {
                  setShowPackDetails(false);
                  setSelectedPack(null);
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            {selectedPack.description && (
              <p className="text-gray-600 mb-6 text-lg">{selectedPack.description}</p>
            )}

            <div className="mb-6">
              <div className="text-3xl font-bold text-primary mb-2">{(selectedPack.basePrice || selectedPack.price || 0).toFixed(2)} DH</div>
              <div className="text-sm text-gray-500">
                {selectedPack.services ? selectedPack.services.length : 0} services inclus
              </div>
            </div>

            {selectedPack.services && selectedPack.services.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-4 text-navy">Services inclus :</h3>
                <div className="space-y-3">
                  {selectedPack.services.map((service, index) => (
                    <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                      <div>
                        <span className="font-medium text-navy">{service.name || service}</span>
                        {service.description && (
                          <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                        )}
                      </div>
                      {service.price && (
                        <span className="font-bold text-primary">{Number(service.price).toFixed(2)} DH</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end mt-6">
              <button
                onClick={() => {
                  setShowPackDetails(false);
                  setSelectedPack(null);
                }}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Pack Modal */}
      {showEditPack && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-auto max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-navy">Modifier le Pack</h2>
              <button
                onClick={() => {
                  setShowEditPack(false);
                  setSelectedPack(null);
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom du pack</label>
                <input
                  type="text"
                  value={editPackData.name}
                  onChange={(e) => setEditPackData({...editPackData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={editPackData.description}
                  onChange={(e) => setEditPackData({...editPackData, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prix de base (DH)</label>
                <input
                  type="number"
                  value={editPackData.basePrice}
                  onChange={(e) => setEditPackData({...editPackData, basePrice: parseFloat(e.target.value) || 0})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Services inclus</label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {editPackData.services.map((service, index) => (
                    <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                      <span>{service.name || service}</span>
                      <button
                        onClick={() => {
                          const newServices = editPackData.services.filter((_, i) => i !== index);
                          setEditPackData({...editPackData, services: newServices});
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowEditPack(false);
                  setSelectedPack(null);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleSavePack}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Sauvegarder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Succès Ajout */}
      {showAddSuccess && (
        <SuccessModal
          title="Succès"
          description={successMessage}
          type="success"
          onClose={() => setShowAddSuccess(false)}
        />
      )}
      
      {/* Delete Confirmation Modal for Packs */}
      {showDeleteConfirm && packToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-auto">
            <h2 className="text-xl font-bold text-navy mb-4">Confirmer la suppression</h2>
            <p className="text-gray-600 mb-6">
              Êtes-vous sûr de vouloir supprimer le pack "{packToDelete.name}" ?
              Cette action est irréversible.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setPackToDelete(null);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={confirmDeletePack}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal for Services */}
      {showServiceDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
            <div className="text-center">
              <h3 className="text-xl font-bold text-navy mb-2">Confirmer la suppression</h3>
              <p className="text-gray-700 mb-6">Voulez-vous vraiment supprimer le service "{serviceToDelete?.service?.name || 'inconnu'}" ?</p>
            </div>
            <div className="flex justify-center gap-4">
              <button 
                onClick={() => {
                  setShowServiceDeleteConfirm(false);
                  setServiceToDelete(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
              >
                Non
              </button>
              <button 
                onClick={confirmDeleteService}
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
              <p className="text-gray-700 mb-6">Le service a été supprimé avec succès.</p>
            </div>
            <div className="mt-6">
              <button onClick={closeDeleteSuccess} className="w-full px-4 py-2 bg-primary text-white rounded-lg">OK</button>
            </div>
          </div>
        </div>
      )}

      { showPrepareDevis && (
        <PrepareDevisFlow onClose={() => setShowPrepareDevis(false)} />
      )}
      
      
      {addServiceModal && (
        <AddServiceModal
          onSubmit={ajouterService}
          onClose={() => setAddServiceModal(false)}
        />
      )}
      
      {serviceToEdit && (
        <AddServiceModal
          initialData={serviceToEdit}
          onSubmit={modifierService}
          onClose={() => setServiceToEdit(null)}
        />
      )}
      
      {showServiceActions && selectedService && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">{selectedService.name}</h2>
              <button onClick={() => { setShowServiceActions(false); setSelectedService(null); }} className="text-gray-500 hover:text-gray-700 text-xl">✕</button>
            </div>
            <div className="space-y-3">
              <button
                onClick={() => { setServiceToEdit(selectedService); setShowServiceActions(false); }}
                className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
              >
                Modifier
              </button>
              <button
                onClick={() => supprimerService(selectedService._id || selectedService.id)}
                className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
      
      
      {showSelector && (
        <EnhancedServiceSelector
          onClose={() => setShowSelector(false)}
          onServicesSelected={handleServicesSelected}
          showCreateQuoteButton={false}
        />
      )}
      
      {/* Pack Details Modal */}
      {showPackDetails && selectedPack && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-auto max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-navy">{selectedPack.name}</h2>
              <button
                onClick={() => {
                  setShowPackDetails(false);
                  setSelectedPack(null);
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            {selectedPack.description && (
              <p className="text-gray-600 mb-6 text-lg">{selectedPack.description}</p>
            )}
            
            <div className="mb-6">
              <div className="text-3xl font-bold text-primary mb-2">{(selectedPack.basePrice || selectedPack.price || 0).toFixed(2)} DH</div>
              <div className="text-sm text-gray-500">
                {selectedPack.services ? selectedPack.services.length : 0} services inclus
              </div>
            </div>
            
            {selectedPack.services && selectedPack.services.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-4 text-navy">Services inclus :</h3>
                <div className="space-y-3">
                  {selectedPack.services.map((service, index) => (
                    <div key={index} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                      <div>
                        <span className="font-medium text-navy">{service.name || service}</span>
                        {service.description && (
                          <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                        )}
                      </div>
                      {service.price && (
                        <span className="font-bold text-primary">{Number(service.price).toFixed(2)} DH</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="flex justify-end mt-6">
              <button
                onClick={() => {
                  setShowPackDetails(false);
                  setSelectedPack(null);
                }}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Edit Pack Modal */}
      {showEditPack && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-auto max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-navy">Modifier le Pack</h2>
              <button
                onClick={() => {
                  setShowEditPack(false);
                  setSelectedPack(null);
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom du pack</label>
                <input
                  type="text"
                  value={editPackData.name}
                  onChange={(e) => setEditPackData({...editPackData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={editPackData.description}
                  onChange={(e) => setEditPackData({...editPackData, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Prix de base (DH)</label>
                <input
                  type="number"
                  value={editPackData.basePrice}
                  onChange={(e) => setEditPackData({...editPackData, basePrice: parseFloat(e.target.value) || 0})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Services inclus</label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {editPackData.services.map((service, index) => (
                    <div key={index} className="flex justify-between items-center bg-gray-50 p-2 rounded">
                      <span>{service.name || service}</span>
                      <button
                        onClick={() => {
                          const newServices = editPackData.services.filter((_, i) => i !== index);
                          setEditPackData({...editPackData, services: newServices});
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => {
                  setShowEditPack(false);
                  setSelectedPack(null);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleSavePack}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Sauvegarder
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && packToDelete && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-auto">
            <h2 className="text-xl font-bold text-navy mb-4">Confirmer la suppression</h2>
            <p className="text-gray-600 mb-6">
              Êtes-vous sûr de vouloir supprimer le pack "{packToDelete.name}" ?
              Cette action est irréversible.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setPackToDelete(null);
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={confirmDeletePack}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CataloguePage;
