import React, { useState, useEffect, useRef, useCallback } from "react";
import Header from "../components/Header.jsx";
import HeroSlider from "../components/HeroSlider";
import { authFetch } from "../utils/authFetch";
import ClientTypeSelectionModal from "../components/ClientTypeSelectionModal";
import ClientSelectionModal from "../components/ClientSelectionModal";
import DevisModel from "../components/DevisModel";
import SuccessModal from "../components/SuccessModal.jsx";

// 🔹 Composant Accordéon pour chaque service
function CatalogueAccordeon({ catalogue, onDelete, onEdit, onShowAtTop, showCreateQuoteButton = true }) {
  const [open, setOpen] = useState(false);
  const subServiceRef = useRef(null);
  const [showClientTypeModal, setShowClientTypeModal] = useState(false);
  const [showClientSelectionModal, setShowClientSelectionModal] = useState(false);
  const [clientType, setClientType] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const [pendingQuote, setPendingQuote] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [downloadData, setDownloadData] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteCatalogueId, setDeleteCatalogueId] = useState(null);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);

  const handleDeleteClick = () => {
    setDeleteCatalogueId(catalogue._id);
    setShowDeleteConfirm(true);
  };
  
  const confirmDelete = async () => {
    if (!deleteCatalogueId) return;
    
    try {
      await fetch(`http://localhost:5000/api/catalogues/${deleteCatalogueId}`, { method: "DELETE" });
      onDelete(deleteCatalogueId); // Trigger parent refresh
      setShowDeleteConfirm(false);
      setDeleteCatalogueId(null);
      setShowDeleteSuccess(true);
    } catch (error) {
      console.error("Erreur suppression catalogue:", error);
      setShowDeleteConfirm(false);
      setDeleteCatalogueId(null);
    }
  };
  
  const closeDeleteSuccess = () => {
    setShowDeleteSuccess(false);
  };

  const toggleOpen = useCallback(() => {
    const newOpenState = !open;
    setOpen(newOpenState);
    if (newOpenState && onShowAtTop) {
      onShowAtTop({
        title: catalogue.title,
        price: catalogue.basePrice,
        items: catalogue.details || [],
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

  const createQuoteFromDetail = (catalogue, detail) => {
    const name = typeof detail === 'object' ? (detail.title || detail.name || detail.code || '') : detail;
    const price = parseFloat(catalogue.basePrice) || 0;
    setPendingQuote({ serviceName: catalogue.title, subName: name, price });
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
          client: { name: selectedClient.name, entreprise: selectedClient.entreprise },
          services: [{ name: pendingQuote.serviceName, price: pendingQuote.price, quantity: 1, subServices: [{ name: pendingQuote.subName }] }],
          calculs: { TVA: 20 }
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
    <div className="border-2 border-violet-deep rounded-xl shadow-sm hover:shadow-md transition-all duration-300 bg-white p-4 sm:p-6 mb-4">
      <div
        onClick={toggleOpen}
        className="cursor-pointer flex justify-between items-center group"
      >
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800 group-hover:text-primary transition-colors duration-200 line-clamp-1">
          {catalogue.title} - {catalogue.basePrice} DH
        </h2>
        <span className="text-primary font-bold transform transition-transform duration-300 text-sm sm:text-base">
          {open ? "▲" : "▼"}
        </span>
      </div>

      {open && (
        <div ref={subServiceRef} style={{ scrollMarginTop: '140px' }} className="mt-4 space-y-3 animate-fadeIn">
          <div className="mb-4 bg-white border-2 border-violet-deep rounded-xl p-4 flex items-center justify-between">
            <div className="font-semibold text-gray-800">{catalogue.title}</div>
            <button onClick={() => onEdit(catalogue)} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg">Ajouter Service</button>
          </div>
          {catalogue.details.length > 0 && (
            <div className="space-y-2">
              {catalogue.details.map((detail, i) => (
                <div key={i} className="flex items-center justify-between px-3 py-2 rounded-md bg-white border-2 border-violet-deep">
                  <span className="text-gray-700 text-sm sm:text-base">{detail}</span>
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-medium text-gray-800 bg-gray-50 px-2 py-1 rounded whitespace-nowrap">
                      {catalogue.basePrice} DH
                    </div>
                    {showCreateQuoteButton && (
                      <button
                        type="button"
                        onClick={() => createQuoteFromDetail(catalogue, detail)}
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
          
          {/* Modal Confirmation Suppression */}
          {showDeleteConfirm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
                <div className="text-center">
                  <h3 className="text-xl font-bold text-navy mb-2">Confirmer la suppression</h3>
                  <p className="text-gray-700 mb-6">Voulez-vous vraiment supprimer ce service ?</p>
                </div>
                <div className="flex justify-center gap-4">
                  <button 
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setDeleteCatalogueId(null);
                    }}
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
          
          <div className="mt-3 flex space-x-2 justify-end">
            <button
              onClick={() => onEdit(catalogue)}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              <i className="ri-edit-2-line text-base"></i>
            </button>
            <button
              onClick={handleDeleteClick}
              className="text-red-600 hover:text-red-800 text-sm font-medium"
            >
              <i className="ri-delete-bin-line text-base"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// 🔹 Page principale
function DevWebPage() {
  const [catalogues, setCatalogues] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [newCatalogue, setNewCatalogue] = useState({
    code: "",
    title: "",
    basePrice: 0,
    details: [],
  });
  const [editCatalogue, setEditCatalogue] = useState(null);
  const heroRef = useRef(null);
  const [topService, setTopService] = useState(null);

  // Charger les catalogues depuis l’API
  useEffect(() => {
    fetch("http://localhost:5000/api/catalogues")
      .then((res) => res.json())
      .then((data) => setCatalogues(data))
      .catch((err) => console.error(err));
  }, []);

  // Ajouter ou modifier un service
  const saveCatalogue = async () => {
    const url = editCatalogue
      ? `http://localhost:5000/api/catalogues/${editCatalogue._id}`
      : "http://localhost:5000/api/catalogues";
    const method = editCatalogue ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCatalogue),
    });

    const data = await res.json();

    if (editCatalogue) {
      setCatalogues(catalogues.map((c) => (c._id === data._id ? data : c)));
      setSuccessMessage(`Service "${newCatalogue.title}" modifié avec succès`);
      setShowEditSuccess(true);
    } else {
      setCatalogues([...catalogues, data]);
      setSuccessMessage(`Service "${newCatalogue.title}" ajouté avec succès`);
      setShowEditSuccess(true);
    }

    setNewCatalogue({ code: "", title: "", basePrice: 0, details: [] });
    setModalOpen(false);
  };

    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState(null);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [showEditSuccess, setShowEditSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  
  // Supprimer un service
  const deleteCatalogue = async (id) => {
    await fetch(`http://localhost:5000/api/catalogues/${id}`, { method: "DELETE" });
    setCatalogues(catalogues.filter((c) => c._id !== id));
  };
  
  const deleteCatalogueWithConfirm = async (id) => {
    setServiceToDelete(id);
    setShowDeleteConfirm(true);
  };
  
  const confirmDeleteService = async () => {
    if (!serviceToDelete) return;
    
    try {
      await fetch(`http://localhost:5000/api/catalogues/${serviceToDelete}`, { method: "DELETE" });
      setCatalogues(catalogues.filter((c) => c._id !== serviceToDelete));
      setShowDeleteConfirm(false);
      setServiceToDelete(null);
      setShowDeleteSuccess(true);
    } catch (error) {
      console.error("Erreur suppression service:", error);
      setShowDeleteConfirm(false);
      setServiceToDelete(null);
    }
  };
  
  const closeDeleteSuccess = () => {
    setShowDeleteSuccess(false);
  };

  // Modifier un service
  const startEdit = (catalogue) => {
    setEditCatalogue(catalogue);
    setNewCatalogue({ ...catalogue });
    setModalOpen(true);
  };

  // Show selected service details in hero area and scroll to top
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
    <Header onglet="Développement Web" icon="💻">
      <div ref={heroRef}>
        <HeroSlider slides={[{ subtitle: "Découvrez les services de développement web." }]} className="h-56">
         
        </HeroSlider>
      </div>
      <div className="mt-6 max-w-7xl mx-auto">
        {/* Titre et boutons */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-100 rounded-2xl p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 text-center lg:text-left">
              Développement Web
            </h1>

            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
              <button
                onClick={() => {
                  setModalOpen(true);
                  setEditCatalogue(null);
                  setNewCatalogue({ code: "", title: "", basePrice: 0, details: [] });
                }}
                className="bg-gradient-to-r from-purple-main to-pink-500 hover:from-purple-dark hover:to-pink-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-sm sm:text-base"
              >
                <span>Ajouter Service</span>
              </button>
            </div>
          </div>
        </div>

        {/* Liste des services */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {catalogues.map((c) => (
            <CatalogueAccordeon
              key={c._id}
              catalogue={c}
              onDelete={deleteCatalogueWithConfirm}
              onEdit={startEdit}
              onShowAtTop={handleShowAtTop}
            />
          ))}
        </div>

        {/* Modal d'ajout ou modification */}
        {modalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center p-2 sm:p-4 z-50 backdrop-blur-sm">
            <div className="bg-white p-4 sm:p-6 md:p-8 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-auto relative animate-scaleIn mx-2">
              <button
                onClick={() => setModalOpen(false)}
                className="absolute top-2 right-2 sm:top-4 sm:right-4 text-2xl font-bold text-gray-500 hover:text-red-500 transition-colors duration-200 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
              >
                ×
              </button>

              <h2 className="text-xl sm:text-2xl font-bold mb-4 text-center sm:text-left">
                {editCatalogue ? "Modifier le service" : "Ajouter un service"}
              </h2>

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Code"
                  value={newCatalogue.code}
                  onChange={(e) =>
                    setNewCatalogue({ ...newCatalogue, code: e.target.value })
                  }
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-primary focus:border-transparent text-sm sm:text-base"
                />

                <input
                  type="text"
                  placeholder="Titre"
                  value={newCatalogue.title}
                  onChange={(e) =>
                    setNewCatalogue({ ...newCatalogue, title: e.target.value })
                  }
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-primary focus:border-transparent text-sm sm:text-base"
                />

                <input
                  type="number"
                  placeholder="Prix"
                  value={newCatalogue.basePrice}
                  onChange={(e) =>
                    setNewCatalogue({
                      ...newCatalogue,
                      basePrice: Number(e.target.value),
                    })
                  }
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-primary focus:border-transparent text-sm sm:text-base"
                />

                <input
                  type="text"
                  placeholder="Détails (séparés par des ///)"
                  value={newCatalogue.details.join("///")}
                  onChange={(e) =>
                    setNewCatalogue({
                      ...newCatalogue,
                      details: e.target.value.split("///"),
                    })
                  }
                  className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:ring-2 focus:ring-primary focus:border-transparent text-sm sm:text-base"
                />

                <button
                  onClick={saveCatalogue}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-3 rounded-lg w-full flex items-center justify-center space-x-2 transition-all duration-200 shadow-md hover:shadow-lg mt-4 text-sm sm:text-base"
                >
                  {editCatalogue ? (
                    <>
                      <i className="ri-save-line"></i> <span>Modifier Service</span>
                    </>
                  ) : (
                    <>
                      <i className="ri-add-circle-line"></i>{" "}
                      <span>Ajouter Service</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

      {/* Modal Confirmation Suppression */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
            <div className="text-center">
              <h3 className="text-xl font-bold text-navy mb-2">Confirmer la suppression</h3>
              <p className="text-gray-700 mb-6">Voulez-vous vraiment supprimer ce service ?</p>
            </div>
            <div className="flex justify-center gap-4">
              <button 
                onClick={() => {
                  setShowDeleteConfirm(false);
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
      
      {/* Success Modal */}
      {showEditSuccess && (
        <SuccessModal
          title="Succès"
          description={successMessage}
          type="success"
          onClose={() => setShowEditSuccess(false)}
        />
      )}
      
      </div>
    </Header>
  );
}

export default DevWebPage;
