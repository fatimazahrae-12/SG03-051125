import React, { useState, useEffect, useRef, useCallback } from "react";
import Header from "../components/Header.jsx";
import HeroSlider from "../components/HeroSlider";
import { authFetch } from "../utils/authFetch";
import ClientTypeSelectionModal from "../components/ClientTypeSelectionModal";
import ClientSelectionModal from "../components/ClientSelectionModal";
import DevisModel from "../components/DevisModel";
import SuccessModal from "../components/SuccessModal.jsx";
// Accordéon pour chaque catégorie de service
function CatalogueAccordeon({ category, onEdit, onDelete, onShowAtTop, showCreateQuoteButton = true }) {
  const [open, setOpen] = useState(false);
  const subServiceRef = useRef(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [downloadData, setDownloadData] = useState(null);
  const [showClientTypeModal, setShowClientTypeModal] = useState(false);
  const [showClientSelectionModal, setShowClientSelectionModal] = useState(false);
  const [clientType, setClientType] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const [pendingQuote, setPendingQuote] = useState(null);
  
  const toggleOpen = useCallback(() => {
    const newOpenState = !open;
    setOpen(newOpenState);
    if (newOpenState && onShowAtTop) {
      onShowAtTop({
        title: category.name,
        price: category.basePrice,
        items: category.packs || [],
        isPackList: true,
      });
    }
    
    if (newOpenState) {
      // Wait for the component to render
      setTimeout(() => {
        const element = subServiceRef.current;
        if (element) {
          // Get the header and hero slider heights
          const header = document.querySelector('header');
          const heroSlider = document.querySelector('.hero-slider');
          const headerHeight = header ? header.offsetHeight : 0;
          const heroHeight = heroSlider ? heroSlider.offsetHeight : 0;
          const totalOffset = headerHeight + heroHeight + 20; // Add some padding
          
          // Calculate the target position
          const elementTop = element.getBoundingClientRect().top + window.pageYOffset;
          const targetPosition = elementTop - totalOffset;
          
          // Scroll to the target position
          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      }, 100); // Give more time for full render
    }
  }, [open]);

  const createQuoteFromDetail = (category, pack, detail) => {
    const name = typeof detail === 'object' ? (detail.title || detail.name || detail.code || '') : detail;
    const price = parseFloat(pack.basePrice) || 0;
    setPendingQuote({ serviceName: category.name, subName: name, price });
    setShowClientTypeModal(true);
  };

  const handleSelectClientType = (type) => {
    setClientType(type);
    setShowClientTypeModal(false);
    setShowClientSelectionModal(true);
  };

  const finalizeQuote = async () => {
    if (!pendingQuote || !selectedClient) return;
    const totalHT = pendingQuote.price;
    const TVA = 20;
    const totalTTC = parseFloat((totalHT * (1 + TVA / 100)).toFixed(2));
    const body = {
      clientName: selectedClient.name || selectedClient.entreprise,
      clientId: selectedClient._id,
      type: clientType,
      services: [{ name: pendingQuote.serviceName, quantity: 1, price: pendingQuote.price, subServices: [{ name: pendingQuote.subName, price: pendingQuote.price, quantity: 1 }] }],
      totalHT,
      TVA,
      totalTTC,
      remise: 0,
      frais: 0
    };
    try {
      const res = await authFetch('http://localhost:5000/api/devis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (res && res.ok) {
        const data = await res.json();
        setShowSuccessModal(true);
        setDownloadData({
          idDevis: data.idDevis,
          client: { name: selectedClient.name || selectedClient.entreprise, entreprise: selectedClient.entreprise || '' },
          services: [{ name: pendingQuote.serviceName, price: pendingQuote.price, quantity: 1, subServices: [{ name: pendingQuote.subName }] }],
          calculs: { TVA }
        });
      } else {
        alert('Erreur lors de la création du devis');
      }
    } catch (e) {
      alert('Erreur réseau');
    } finally {
      setShowClientSelectionModal(false);
      setSelectedClient(null);
      setClientType(null);
      setPendingQuote(null);
    }
  };

  const handleClientChosen = (client) => {
    setSelectedClient(client);
    finalizeQuote();
  };

  return (
    <div className="border-2 border-violet-deep rounded-xl shadow-sm hover:shadow-md transition-all duration-300 bg-white p-6 mb-4">
      <div
        className="cursor-pointer flex justify-between items-center group"
        onClick={toggleOpen}
      >
        <div className="flex items-center space-x-4">
          <div className="w-3 h-3 bg-gradient-to-r from-primary to-blue-500 rounded-full group-hover:scale-125 transition-transform duration-300"></div>
          <h2 className="text-xl font-semibold text-gray-800 group-hover:text-primary transition-colors duration-200">
            {category.name}
          </h2>
        </div>
        <div className="flex items-center space-x-3">
          <span className="text-xs font-semibold bg-primary/10 text-primary px-3 py-1 rounded-full">
            {category.packs.length} packs
          </span>
          <span className="text-primary font-bold transform transition-transform duration-300">
            {open ? "▲" : "▼"}
          </span>
        </div>
      </div>

      {open && (
        <div ref={subServiceRef} style={{ scrollMarginTop: '140px' }} className="mt-4 space-y-4 animate-fadeIn">
          <div className="mb-4 bg-white border-2 border-violet-deep rounded-xl p-4 flex items-center justify-between">
            <div className="font-semibold text-gray-800">{category.name}</div>
            <button onClick={() => onEdit(category)} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg">Ajouter Service</button>
          </div>
          {category.packs.map((pack, idx) => (
            <div key={idx} className="border-t border-gray-100 pt-4 mt-4">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-medium text-gray-700">{pack.title}</h3>
                <span className="text-primary font-bold bg-primary/10 px-3 py-1 rounded-lg">
                  {pack.basePrice} DH
                </span>
              </div>
              {pack.details.length > 0 && (
                <div className="space-y-2 mt-2">
                  {pack.details.map((detail, i) => (
                    <div key={i} className="flex items-center justify-between px-3 py-2 rounded-md bg-white border-2 border-violet-deep">
                      <div className="text-gray-700 text-sm leading-relaxed">{detail}</div>
                      <div className="flex items-center gap-3">
                        <div className="text-sm font-medium text-gray-800 bg-gray-50 px-2 py-1 rounded whitespace-nowrap">
                          {pack.basePrice} DH
                        </div>
                        {showCreateQuoteButton && (
                          <button
                            type="button"
                            onClick={() => createQuoteFromDetail(category, pack, detail)}
                            className="text-[12px] px-2 py-1 rounded border border-violet-deep text-violet-deep hover:bg-violet-deep hover:text-white transition"
                          >
                            Créer Devis
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {showSuccessModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
                <div className="text-center">
                  <h3 className="text-xl font-bold text-navy mb-2">Devis créé</h3>
                  <p className="text-violet-deep">Le devis {downloadData?.idDevis} a été créé et téléchargé.</p>
                </div>
                <div className="mt-6">
                  <button onClick={() => setShowSuccessModal(false)} className="w-full px-4 py-2 bg-primary text-white rounded-lg">OK</button>
                </div>
              </div>
            </div>
          )}

          {downloadData && (
            <DevisModel
              autoGeneratePDF={true}
              onClose={() => setDownloadData(null)}
              services={downloadData.services}
              client={downloadData.client}
              idDevis={downloadData.idDevis}
              calculs={downloadData.calculs}
            />
          )}
        </div>
      )}

      {showClientTypeModal && (
        <ClientTypeSelectionModal
          onClose={() => setShowClientTypeModal(false)}
          onSelectClientType={handleSelectClientType}
        />
      )}
      {showClientSelectionModal && (
        <ClientSelectionModal
          clientType={clientType}
          onClose={() => { setShowClientSelectionModal(false); setShowClientTypeModal(true); }}
          onSelectClient={handleClientChosen}
        />
      )}

      <div className="flex justify-end mt-4 space-x-2">
        <button
          onClick={() => onEdit(category)}
               className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            <i className="ri-edit-2-line text-base"></i>
        </button>
        <button
          onClick={() => onDelete(category)}
          className="text-red-600 hover:text-red-800 text-sm font-medium"
          >
            <i className="ri-delete-bin-line text-base"></i>
        </button>
      </div>
    </div>
  );
}

// Modale ajout / modification
function ModalCategory({ isOpen, onClose, onSave, initialData }) {
  const [name, setName] = useState(initialData?.name || "");
  const [packs, setPacks] = useState(initialData?.packs || []);

  useEffect(() => {
    setName(initialData?.name || "");
    setPacks(initialData?.packs || []);
  }, [initialData]);

  const handleAddPack = () => setPacks([...packs, { title: "", basePrice: 0, details: [] }]);

  const handlePackChange = (index, field, value) => {
    const newPacks = [...packs];
    if (field === "details") {
      newPacks[index][field] = value.split("///"); 
    } else if (field === "basePrice") {
      newPacks[index][field] = Number(value);
    } else {
      newPacks[index][field] = value;
    }
    setPacks(newPacks);
  };

  const handleRemovePack = (index) => setPacks(packs.filter((_, i) => i !== index));

  const handleSubmit = () => {
    if (!name) {
      alert("Nom de la catégorie requis !");
      return;
    }
    onSave({ name, packs });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">
            {initialData ? "Modifier la catégorie" : "Ajouter une catégorie"}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl bg-gray-100 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
          >
            ×
          </button>
        </div>

        <div className="space-y-4">
          <input
            type="text"
            placeholder="Nom catégorie"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border px-3 py-2 rounded"
          />

          <div className="space-y-3">
            <h4 className="font-medium">Packs :</h4>
            {packs.map((pack, index) => (
              <div key={index} className="flex flex-col space-y-2 border p-2 rounded">
                <input
                  type="text"
                  placeholder="Titre pack"
                  value={pack.title}
                  onChange={(e) => handlePackChange(index, "title", e.target.value)}
                  className="w-full border px-2 py-1 rounded"
                />
                <input
                  type="number"
                  placeholder="Prix"
                  value={pack.basePrice}
                  onChange={(e) => handlePackChange(index, "basePrice", e.target.value)}
                  className="w-full border px-2 py-1 rounded"
                />
                <input
                  type="text"
                  placeholder="Détails (séparer par /// )"
                  value={pack.details.join(",")}
                  onChange={(e) => handlePackChange(index, "details", e.target.value)}
                  className="w-full border px-2 py-1 rounded"
                />
                <button
                  onClick={() => handleRemovePack(index)}
                  className="text-red-600 hover:text-red-800 self-end"
                >
                  × Supprimer pack
                </button>
              </div>
            ))}
            <button
              onClick={handleAddPack}
              className="px-4 py-2 bg-primary text-white rounded hover:bg-blue-700 transition-colors"
            >
              + Ajouter pack
            </button>
          </div>

          <div className="flex justify-end space-x-3 mt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
            >
              Annuler
            </button>
            <button
              onClick={handleSubmit}
              className="px-4 py-2 bg-primary text-white rounded hover:bg-blue-700 transition-colors"
            >
              Enregistrer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}



// Page principale
export default function ImpressionPage() {
  const [services, setServices] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const heroRef = useRef(null);
  const [topService, setTopService] = useState(null);
  const [showEditSuccess, setShowEditSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState(null);

  // 🔹 fetch des données depuis le backend
  const fetchServices = async () => {
    const res = await fetch("http://localhost:5000/api/impression");
    const data = await res.json();
    setServices(data);
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // 🔹 CRUD
  const handleSave = async (serviceData) => {
    if (editingService) {
      // update
      const res = await fetch(
        `http://localhost:5000/api/impression/${editingService._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(serviceData),
        }
      );
      if (res.ok) {
        fetchServices();
        setModalOpen(false);
        setEditingService(null);
        setSuccessMessage(`Service "${serviceData.name}" modifié avec succès`);
        setShowEditSuccess(true);
      }
    } else {
      // create
      const res = await fetch("http://localhost:5000/api/impression", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(serviceData),
      });
      if (res.ok) {
        fetchServices();
        setModalOpen(false);
        setSuccessMessage(`Service "${serviceData.name}" ajouté avec succès`);
        setShowEditSuccess(true);
      }
    }
  };

  const handleDelete = (service) => {
    setServiceToDelete(service);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!serviceToDelete) return;
    
    const res = await fetch(`http://localhost:5000/api/impression/${serviceToDelete._id}`, { method: "DELETE" });
    if (res.ok) {
      fetchServices();
      setShowDeleteConfirm(false);
      setServiceToDelete(null);
    } else {
      setShowDeleteConfirm(false);
      setServiceToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setServiceToDelete(null);
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setModalOpen(true);
  };

  const handleShowAtTop = (payload) => {
    setTopService(payload);
    setTimeout(() => {
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect();
        const offset = rect.top + window.pageYOffset - 20;
        window.scrollTo({ top: offset, behavior: "smooth" });
      }
    }, 50);
  };

  return (
    <Header onglet="Impression" icon="MD">
      <div ref={heroRef}>
        <HeroSlider slides={[{ subtitle: "Explorez nos services d'impression et leurs packs." }]} className="h-56">
          
        
        </HeroSlider>
      </div>
      <div className="mt-6 max-w-7xl mx-auto">
       <div className="bg-gradient-to-r from-purple-50 to-pink-100 rounded-2xl p-6 mb-8">
  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
    <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center sm:text-left">
      Impression
    </h1>

    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-center sm:justify-end">
      <button
        onClick={() => setModalOpen(true)}
        className="bg-gradient-to-r from-purple-main to-pink-500 hover:from-purple-dark hover:to-pink-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold flex justify-center items-center space-x-2 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 w-full sm:w-auto text-sm sm:text-base"
      >
        Ajouter Service
      </button>
    </div>
  </div>
</div>


        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {services.map((service) => (
            <CatalogueAccordeon
              key={service._id}
              category={service}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onShowAtTop={handleShowAtTop}
            />
          ))}
        </div>

        <ModalCategory
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setEditingService(null);
          }}
          onSave={handleSave}
          initialData={editingService}
        />

        {/* Success Modal */}
        {showEditSuccess && (
          <SuccessModal
            title="Succès"
            description={successMessage}
            type="success"
            onClose={() => setShowEditSuccess(false)}
          />
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
              <div className="text-center">
                <h3 className="text-xl font-bold text-navy mb-2">Confirmer la suppression</h3>
                <p className="text-gray-700 mb-6">Voulez-vous vraiment supprimer le service "{serviceToDelete?.name}" ?</p>
              </div>
              <div className="flex justify-center gap-4">
                <button 
                  onClick={cancelDelete}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                >
                  Non
                </button>
                <button 
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  Oui
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        .animate-scaleIn { animation: scaleIn 0.2s ease-out; }
      `}</style>
    </Header>
  );
}
