import React, { useState, useEffect, useRef, useCallback } from "react";
import Header from "../components/Header.jsx";
import DevisModel from "../components/DevisModel.jsx";
import HeroSlider from "../components/HeroSlider";
import { authFetch } from "../utils/authFetch";
import ClientTypeSelectionModal from "../components/ClientTypeSelectionModal";
import ClientSelectionModal from "../components/ClientSelectionModal";

function VideoAnimationPage() {
  const [services, setServices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editService, setEditService] = useState(null);
  const [showDevis, setShowDevis] = useState(false);
  const [clientName, setClientName] = useState("");
  const [numeroDevis, setNumeroDevis] = useState("0001");
  const [numeroCommande, setNumeroCommande] = useState("CMD-001");
  const [selectedPacks, setSelectedPacks] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState(null);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [showEditSuccess, setShowEditSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const heroRef = useRef(null);
  const [topService, setTopService] = useState(null);

  // === Charger tous les services ===
  const fetchServices = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/video-animations");
      const data = await res.json();
      setServices(data);
    } catch (err) {
      console.error("Erreur fetch services:", err);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // === Ajouter service ===
  const handleAddService = async (service) => {
    try {
      const res = await fetch("http://localhost:5000/api/video-animations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(service),
      });
      const data = await res.json();
      setServices([...services, data]);
    } catch (err) {
      console.error("Erreur ajout service:", err);
    }
  };

  // === Supprimer service ===
  const handleDeleteService = async (id) => {
    setDeleteItemId(id);
    setShowDeleteConfirm(true);
  };

  const confirmDeleteService = async () => {
    if (!deleteItemId) return;
    
    try {
      const serviceToDelete = services.find(s => s._id === deleteItemId);
      await fetch(`http://localhost:5000/api/video-animations/${deleteItemId}`, {
        method: "DELETE",
      });
      setServices(services.filter((s) => s._id !== deleteItemId));
      setShowDeleteConfirm(false);
      setDeleteItemId(null);
      setSuccessMessage(`Service "${serviceToDelete?.name}" supprimé avec succès`);
      setShowEditSuccess(true);
    } catch (err) {
      console.error("Erreur suppression service:", err);
      setShowDeleteConfirm(false);
      setDeleteItemId(null);
    }
  };

  const closeDeleteSuccess = () => {
    setShowDeleteSuccess(false);
  };

  // === Modifier service ===
  const handleSaveEdit = async (service) => {
    console.log("handleSaveEdit called with service:", service);
    try {
      const res = await fetch(
        `http://localhost:5000/api/video-animations/${service._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(service),
        }
      );
      console.log("Edit response:", res);
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      console.log("Edit response data:", data);
      setServices(services.map((s) => (s._id === data._id ? data : s)));
      setEditService(null);
      setShowModal(false); // Close the modal after successful edit
      setSuccessMessage(`Service "${service.name}" modifié avec succès`);
      setShowEditSuccess(true);
    } catch (err) {
      console.error("Erreur modification service:", err);
      alert("Erreur lors de la modification du service: " + err.message);
    }
  };

  const handleEditService = (service) => {
    setEditService(service);
    setShowModal(true);
  };

  // === Accordeon Service ===
  const ServiceAccordeon = ({ service, showCreateQuoteButton = true }) => {
    console.log("ServiceAccordeon called with service:", service);
    const [open, setOpen] = useState(false);
    console.log("Current open state:", open);
    const subServiceRef = useRef(null);
    
    const toggleOpen = useCallback(() => {
      const newOpenState = !open;
      setOpen(newOpenState);
      
      // Scroll to sub-services when opening
      if (newOpenState && subServiceRef.current) {
        setTimeout(() => {
          const element = subServiceRef.current;
          // Only scroll if the element is not already visible
          if (typeof window !== 'undefined') {
            const rect = element.getBoundingClientRect();
            const isVisible = rect.top >= 0 && rect.bottom <= window.innerHeight;
            
            if (!isVisible) {
              element.scrollIntoView({
                behavior: 'smooth',
                block: 'nearest',
              });
            }
          } else {
            // Fallback for SSR or if window is not available
            element.scrollIntoView({
              behavior: 'smooth',
              block: 'nearest',
            });
          }
        }, 10); // Small delay to ensure render
      }
    }, [open]);

    const [showClientTypeModal, setShowClientTypeModal] = useState(false);
    const [showClientSelectionModal, setShowClientSelectionModal] = useState(false);
    const [clientType, setClientType] = useState(null);
    const [selectedClient, setSelectedClient] = useState(null);
    const [pendingQuote, setPendingQuote] = useState(null);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [downloadData, setDownloadData] = useState(null);

    const createQuoteFromDetail = (service, pack, detail) => {
      const name = typeof detail === 'object' ? (detail.title || detail.name || detail.code || '') : detail;
      const price = parseFloat(pack.basePrice) || 0;
      setPendingQuote({ serviceName: service.name, subName: name, price });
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
      <div className="border-2 border-violet-deep rounded-xl shadow-sm hover:shadow-md transition-all duration-300 bg-white p-6">
        <div
          onClick={toggleOpen}
          className="cursor-pointer flex justify-between items-center group"
        >
          <div className="flex items-center space-x-4">
            <div className="w-3 h-3 bg-gradient-to-r from-primary to-blue-500 rounded-full group-hover:scale-125 transition-transform duration-300"></div>
            <h2 className="text-xl font-semibold text-gray-800 group-hover:text-primary transition-colors duration-200">
              {service.name}
            </h2>
          </div>
          <div className="flex items-center space-x-3">
            <span className="text-xs font-semibold bg-primary/10 text-primary px-3 py-1 rounded-full">
              {(service.packs || []).length} packs
            </span>
            <span className="text-primary font-bold transform transition-transform duration-300">
              {open ? "▲" : "▼"}
            </span>
          </div>
        </div>

        {open && (
          console.log("Rendering content for service:", service.name, "open state:", open),
          <div ref={subServiceRef} style={{ scrollMarginTop: '140px' }} className="mt-4 space-y-3 animate-fadeIn">
            <div className="mb-4 bg-white border-2 border-violet-deep rounded-xl p-4 flex items-center justify-between">
              <div className="font-semibold text-gray-800">{service.name}</div>
              <button onClick={() => handleEditService(service)} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg">Ajouter Service</button>
            </div>
            {console.log("Rendering packs for service:", service.name, "packs:", service.packs)}
            {(service.packs || []).map((pack, idx) => (
              <div key={idx} className="border-t border-gray-100 pt-4 mt-4">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-medium text-gray-700">{pack.title}</h3>
                  <span className="text-primary font-bold bg-primary/10 px-3 py-1 rounded-lg">
                    {pack.basePrice} DH
                  </span>
                </div>
                {(pack.details || []).length > 0 && (
                  <div className="space-y-2">
                    {(pack.details || []).map((detail, i) => (
                      <div key={i} className="flex items-center justify-between px-3 py-2 rounded-md bg-white border-2 border-violet-deep">
                        <div className="text-gray-700 text-sm leading-relaxed">{detail}</div>
                        <div className="flex items-center gap-3">
                          <div className="text-sm font-medium text-gray-800 bg-gray-50 px-2 py-1 rounded whitespace-nowrap">
                            {pack.basePrice} DH
                          </div>
                          {showCreateQuoteButton && (
                            <button
                              type="button"
                              onClick={() => createQuoteFromDetail(service, pack, detail)}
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

            <div className="flex space-x-3 mt-3">
              <button
                onClick={() => handleEditService(service)}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                <i className="ri-edit-2-line text-base"></i>
              </button>
              <button
                onClick={() => handleDeleteService(service._id)}
                className="text-red-600 hover:text-red-800 text-sm font-medium"
              >
                <i className="ri-delete-bin-line text-base"></i>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // === Modal Ajouter/Modifier Service ===
  const ServiceModal = ({ isOpen, onClose, onSave, serviceData }) => {
    const [name, setName] = useState(serviceData?.name || "");
    const [packs, setPacks] = useState(serviceData?.packs || []);

    const addPack = () =>
      setPacks([...packs, { title: "", basePrice: "", details: [] }]);
    const updatePack = (index, field, value) => {
      const updated = [...packs];
      updated[index][field] = value;
      setPacks(updated);
    };
    const addDetail = (packIndex) => {
      const updated = [...packs];
      updated[packIndex].details.push("");
      setPacks(updated);
    };
    const updateDetail = (packIndex, detailIndex, value) => {
      const updated = [...packs];
      updated[packIndex].details[detailIndex] = value;
      setPacks(updated);
    };
    const removePack = (index) => {
      const updated = [...packs];
      updated.splice(index, 1);
      setPacks(updated);
    };

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-start pt-20 z-50">
        <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl max-h-[80vh] overflow-auto relative">
          <button
            onClick={onClose}
            className="absolute top-2 right-2 text-xl font-bold text-gray-700 hover:text-red-500"
          >
            ×
          </button>
          <h2 className="text-2xl font-bold mb-4">
            {serviceData ? "Modifier Service" : "Ajouter Service"}
          </h2>

          <div className="mb-4">
            <label className="block mb-1 font-medium">Nom du service</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            />
          </div>

          {packs.map((pack, i) => (
            <div key={i} className="border-t border-gray-200 pt-4 mt-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-semibold">Pack {i + 1}</h3>
                <button
                  onClick={() => removePack(i)}
                  className="text-red-500 hover:text-red-600"
                >
                  Supprimer Pack
                </button>
              </div>
              <input
                type="text"
                placeholder="Titre du pack"
                value={pack.title}
                onChange={(e) => updatePack(i, "title", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-2"
              />
              <input
                type="number"
                placeholder="Prix de base"
                value={pack.basePrice}
                onChange={(e) => updatePack(i, "basePrice", e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-2"
              />
              <div>
                {(pack.details || []).map((detail, j) => (
                  <div key={j} className="flex items-center space-x-2 mb-1">
                    <input
                      type="text"
                      placeholder="Détail"
                      value={detail}
                      onChange={(e) => updateDetail(i, j, e.target.value)}
                      className="flex-1 border border-gray-300 rounded-lg px-2 py-1"
                    />
                  </div>
                ))}
                <button
                  onClick={() => addDetail(i)}
                  className="text-blue-500 hover:underline mt-1"
                >
                  Ajouter Détail
                </button>
              </div>
            </div>
          ))}

          <button
            onClick={addPack}
            className="mt-4 px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
          >
            Ajouter Pack
          </button>
          <button
            onClick={() => onSave({ _id: serviceData?._id, name, packs })}
            className="mt-6 px-6 py-3 bg-primary text-white rounded-xl hover:bg-blue-600"
          >
            Enregistrer
          </button>
        </div>
      </div>
    );
  };

  // === Rendu Principal ===
  return (
    <Header onglet="Vidéo & Animation" icon="MD">
      <div ref={heroRef}>
        <HeroSlider slides={[{ subtitle: "Vidéo & Animation: gérez vos services et packs." }]} className="h-56">

        </HeroSlider>
      </div>
      <div className="mt-6 max-w-7xl mx-auto">
        {/* Boutons */}
        <div className="bg-gradient-to-r from-purple-50 to-pink-100 rounded-2xl p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center sm:text-left">
              Vidéo & Animation
            </h1>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <button
                onClick={() => setShowModal(true)}
                className="bg-gradient-to-r from-purple-main to-pink-500 hover:from-purple-dark hover:to-pink-600 text-white px-6 py-3 rounded-xl font-semibold flex justify-center items-center space-x-2 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 w-full sm:w-auto"
              >
                <span>Ajouter Service</span>
              </button>
            </div>
          </div>
        </div>

        {/* Liste Services */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {services.map((service) => (
            <ServiceAccordeon key={service._id} service={service} showCreateQuoteButton={true} />
          ))}
        </div>


        {/* Modal Ajouter/Modifier Service */}
        <ServiceModal
          isOpen={showModal}
          onClose={() => {
            setShowModal(false);
            setEditService(null);
          }}
          onSave={editService ? handleSaveEdit : handleAddService}
          serviceData={editService}
        />

        {/* Modal Devis */}
        {showDevis && (
          <DevisModel
            onClose={() => setShowDevis(false)}
            autoGeneratePDF={true}
            services={selectedPacks}
            client={{ name: clientName }}
            idDevis={numeroDevis}
            idCmd={numeroCommande}
            totalPrice={totalPrice}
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
                    setDeleteItemId(null);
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
        
        {/* Modal Succès Édition */}
        {showEditSuccess && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
              <div className="text-center">
                <h3 className="text-xl font-bold text-green-600 mb-2">Succès</h3>
                <p className="text-gray-700 mb-6">{successMessage}</p>
              </div>
              <div className="mt-6">
                <button onClick={() => setShowEditSuccess(false)} className="w-full px-4 py-2 bg-primary text-white rounded-lg">OK</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </Header>
  );
}

export default VideoAnimationPage;
