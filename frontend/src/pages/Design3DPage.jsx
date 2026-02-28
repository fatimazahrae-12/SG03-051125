import { useEffect, useState, useRef, useCallback } from "react";
import Header from "../components/Header";
import DevisModel from "../components/DevisModel";
import HeroSlider from "../components/HeroSlider";
import { authFetch } from "../utils/authFetch";
import ClientTypeSelectionModal from "../components/ClientTypeSelectionModal";
import ClientSelectionModal from "../components/ClientSelectionModal";
import SuccessModal from "../components/SuccessModal.jsx";

export default function Design3DPage() {
  const [services, setServices] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editService, setEditService] = useState(null);
  const [form, setForm] = useState({ code: "", title: "", basePrice: 0, items: [] });
  const [newItem, setNewItem] = useState({ code: "", title: "", price: 0 });
  const [openDetails, setOpenDetails] = useState(null);
  const detailsRefs = useRef({});
  const heroRef = useRef(null);
  const [topService, setTopService] = useState(null);
  
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState(null);
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [showEditSuccess, setShowEditSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Devis preview state
  const [showDevis, setShowDevis] = useState(false);
  const [devisPayload, setDevisPayload] = useState({
    client: { name: "" },
    services: [], // array of { name, quantity, price }
    idDevis: `DEV-${String(Math.floor(Math.random() * 9000) + 1000).padStart(4, '0')}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
    idCmd: `CMD-${String(Math.floor(Math.random() * 9000) + 1000).padStart(4, '0')}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
  });

  // Charger les services depuis l'API
  useEffect(() => {
    fetch("http://localhost:5000/api/design3d")
      .then((res) => res.json())
      .then(setServices)
      .catch((err) => console.error("Erreur chargement:", err));
  }, []);

  // Ajouter / modifier service
  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editService ? `http://localhost:5000/api/design3d/${editService._id}` : "http://localhost:5000/api/design3d";
    const method = editService ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      if (editService) {
        setServices((prev) => prev.map((s) => (s._id === data._id ? data : s)));
        setSuccessMessage(`Service "${form.title}" modifié avec succès`);
        setShowEditSuccess(true);
      } else {
        setServices((prev) => [...prev, data]);
        setSuccessMessage(`Service "${form.title}" ajouté avec succès`);
        setShowEditSuccess(true);
      }
      handleClose();
    } else {
      console.error("Erreur d’enregistrement :", data);
    }
  };

  const [showClientTypeModal, setShowClientTypeModal] = useState(false);
  const [showClientSelectionModal, setShowClientSelectionModal] = useState(false);
  const [clientType, setClientType] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const [pendingQuote, setPendingQuote] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [downloadData, setDownloadData] = useState(null);

  const createQuoteFromItem = (srv, it) => {
    const name = typeof it === 'object' ? (it.title || it.name || it.code || '') : it;
    const price = typeof it === 'object' ? (parseFloat(it.price) || 0) : 0;
    setPendingQuote({ serviceName: srv.title, subName: name, price });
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

  const handleDelete = async (id) => {
    setServiceToDelete(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!serviceToDelete) return;
    
    try {
      await fetch(`http://localhost:5000/api/design3d/${serviceToDelete}`, { method: "DELETE" });
      setServices((prev) => prev.filter((s) => s._id !== serviceToDelete));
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

  const addItem = () => {
    if (!newItem.code || !newItem.title || !newItem.price) return;
    setForm({ ...form, items: [...form.items, newItem] });
    setNewItem({ code: "", title: "", price: 0 });
  };

  const removeItem = (index) => {
    const updated = [...form.items];
    updated.splice(index, 1);
    setForm({ ...form, items: updated });
  };

  const handleClose = () => {
    setModalOpen(false);
    setEditService(null);
    setForm({ code: "", title: "", basePrice: 0, items: [] });
    setNewItem({ code: "", title: "", price: 0 });
  };

  // Callback appelé par le calculateur quand l'utilisateur valide (générer le devis)
  const handleGenerateDevis = ({ clientName, categories, items, servicesForDevis, total }) => {
    // servicesForDevis = [{ name, quantity, price }]
    setDevisPayload({
      client: { name: clientName || "Client" },
      services: servicesForDevis,
      idDevis: `DEV-${String(Math.floor(Math.random() * 9000) + 1000).padStart(4, '0')}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
      idCmd: `CMD-${String(Math.floor(Math.random() * 9000) + 1000).padStart(4, '0')}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`,
      total,
    });
    setShowDevis(true);
  };

  return (
    <Header onglet="Modélisation 3D & Aménagement Intérieur" icon="MD">
      <div ref={heroRef}>
        <HeroSlider slides={[{ subtitle: "Modélisation 3D: gérez services et sous-services." }]} className="h-56">

        </HeroSlider>
      </div>
      <div className="mt-6 max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-purple-50 to-pink-100 rounded-2xl p-6 mb-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 text-center sm:text-left">
              Modélisation 3D & Aménagement Intérieur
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

        {/* Liste des services */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {services.map((srv) => (
            <div
              key={srv._id}
              className="border-2 border-violet-deep rounded-xl p-5 bg-white shadow-sm hover:shadow-md transition"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{srv.title}</h3>
                  <p className="text-sm text-gray-500">{srv.code}</p>
                  <p className="text-primary font-medium mt-1">
                    Prix de base : {srv.basePrice} DH
                  </p>
                </div>

                {srv.items && srv.items.length > 0 && (
                  <button
                    onClick={() => {
                      const newOpenState = openDetails === srv._id ? null : srv._id;
                      setOpenDetails(newOpenState);
                      if (newOpenState) {
                        setTopService({
                          title: srv.title,
                          price: srv.basePrice,
                          items: srv.items || [],
                        });
                        setTimeout(() => {
                          if (heroRef.current) {
                            const rect = heroRef.current.getBoundingClientRect();
                            const offset = rect.top + window.pageYOffset - 20;
                            window.scrollTo({ top: offset, behavior: "smooth" });
                          }
                        }, 50);
                      }
                      
                      if (newOpenState && detailsRefs.current[srv._id]) {
                        // Wait for the component to render
                        setTimeout(() => {
                          const element = detailsRefs.current[srv._id];
                          if (element) {
                            // Use scrollIntoView with block: 'start' to position at top
                            // Add offset to account for header and hero slider
                            const header = document.querySelector('header');
                            const heroSlider = document.querySelector('.hero-slider');
                            const headerHeight = header ? header.offsetHeight : 0;
                            const heroHeight = heroSlider ? heroSlider.offsetHeight : 0;
                            const totalOffset = headerHeight + heroHeight + 20;
                            
                            // Scroll to element with calculated offset
                            const elementTop = element.getBoundingClientRect().top + window.pageYOffset;
                            const targetPosition = elementTop - totalOffset;
                            
                            window.scrollTo({
                              top: targetPosition,
                              behavior: 'smooth'
                            });
                          }
                        }, 100); // Give more time for full render
                      }
                    }}
                    className="text-gray-600 hover:text-blue-600 text-xl transition-transform"
                  >
                    {openDetails === srv._id ? "▾" : "▸"}
                  </button>
              )}
              </div>

              {openDetails === srv._id && srv.items && srv.items.length > 0 && (
                <>
                <div ref={el => detailsRefs.current[srv._id] = el} style={{ scrollMarginTop: '140px' }} className="mb-3 bg-white border-2 border-violet-deep rounded-xl p-4 flex items-center justify-between">
                  <div className="font-semibold text-gray-800">{srv.title}</div>
                  <button
                    onClick={() => { setEditService(srv); setForm(srv); setModalOpen(true); }}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
                  >
                    Ajouter Service
                  </button>
                </div>
                <div className="space-y-2 mt-3">
                  {srv.items.map((it, i) => (
                    <div key={i} className="flex items-center justify-between px-3 py-2 rounded-md bg-white border-2 border-violet-deep">
                      <div className="text-gray-700 text-sm leading-relaxed">{it.title}</div>
                      <div className="flex items-center gap-3">
                        <div className="text-sm font-medium text-gray-800 bg-gray-50 px-2 py-1 rounded whitespace-nowrap">{it.price} DH</div>
                        {true && (
                          <button
                            type="button"
                            onClick={() => createQuoteFromItem(srv, it)}
                            className="text-[12px] px-2 py-1 rounded border border-violet-deep text-violet-deep hover:bg-violet-deep hover:text-white transition"
                          >
                            Créer Devis
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                </>
              )}

              <div className="flex justify-end space-x-2 mt-4">
                <button
                  onClick={() => {
                    setEditService(srv);
                    setForm(srv);
                    setModalOpen(true);
                  }}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  <i className="ri-edit-2-line text-base"></i>
                </button>
                <button
                  onClick={() => handleDelete(srv._id)}
                  className="text-red-600 hover:text-red-800 text-sm font-medium"
                >
                  <i className="ri-delete-bin-line text-base"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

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

      {/* Aperçu / génération du Devis (même design DevisModel) */}
      {showDevis && (
        <DevisModel
          autoGeneratePDF={true}
          onClose={() => setShowDevis(false)}
          services={devisPayload.services}
          client={{ name: devisPayload.client.name }}
          idDevis={devisPayload.idDevis}
          idCmd={devisPayload.idCmd}
        />
      )}

      {/* Succès: auto-téléchargement du Devis via DevisModel */}
      {showSuccessModal && downloadData && (
        <DevisModel
          autoGeneratePDF={true}
          onClose={() => { setShowSuccessModal(false); setDownloadData(null); }}
          services={downloadData.services}
          client={{ name: downloadData.client.name || downloadData.client.entreprise }}
          idDevis={downloadData.idDevis}
          idCmd={downloadData.idCmd || `CMD-${String(Math.floor(Math.random() * 9000) + 1000).padStart(4, '0')}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`}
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
                  setServiceToDelete(null);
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

      {/* Modal Ajout/Modification */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl w-full max-w-2xl shadow-lg">
            <h2 className="text-xl font-bold mb-4">{editService ? "Modifier Service" : "Ajouter Service"}</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
              <input type="text" placeholder="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="border p-2 rounded" required />
              <input type="text" placeholder="Titre" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="border p-2 rounded" required />
              <input type="number" placeholder="Prix de base" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })} className="border p-2 rounded" required />
            </div>

            <h3 className="text-lg font-semibold mb-2 text-gray-800">Détails / sous-services :</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <input type="text" placeholder="Code item" value={newItem.code} onChange={(e) => setNewItem({ ...newItem, code: e.target.value })} className="border p-2 rounded" />
              <input type="text" placeholder="Titre item" value={newItem.title} onChange={(e) => setNewItem({ ...newItem, title: e.target.value })} className="border p-2 rounded" />
              <div className="flex gap-2">
                <input type="number" placeholder="Prix" value={newItem.price} onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })} className="border p-2 rounded w-full" />
                <button type="button" onClick={addItem} className="bg-green-600 text-white px-3 rounded hover:bg-green-700">+</button>
              </div>
            </div>

            {form.items.length > 0 && (
              <div className="border rounded p-3 mb-4 max-h-48 overflow-y-auto">
                {form.items.map((it, i) => (
                  <div key={i} className="flex justify-between items-center border-b py-1">
                    <span><strong>{it.title}</strong> — {it.price} DH</span>
                    <button type="button" onClick={() => removeItem(i)} className="text-red-500 hover:text-red-700">✖</button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Enregistrer</button>
              <button type="button" onClick={handleClose} className="ml-3 bg-gray-300 text-gray-800 px-4 py-2 rounded hover:bg-gray-400">Annuler</button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Success Modal */}
      {showEditSuccess && (
        <SuccessModal
          title="Succès"
          description={successMessage}
          type="success"
          onClose={() => setShowEditSuccess(false)}
        />
      )}
    </Header>
  );
}
