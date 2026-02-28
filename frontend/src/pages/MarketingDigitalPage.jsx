import React, { useState, useEffect, useRef, useCallback } from "react";
import Header from "../components/Header.jsx";
import HeroSlider from "../components/HeroSlider";
import { authFetch } from "../utils/authFetch";
import ClientTypeSelectionModal from "../components/ClientTypeSelectionModal";
import ClientSelectionModal from "../components/ClientSelectionModal";
import DevisModel from "../components/DevisModel";
import SuccessModal from "../components/SuccessModal.jsx";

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
        title: category.title,
        price: category.basePrice,
        items: category.items || [],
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
  
  const createQuoteFromItem = (cat, it) => {
    const name = typeof it === 'object' ? (it.title || it.name || it.code || '') : it;
    const price = typeof it === 'object' ? (parseFloat(it.price) || 0) : 0;
    setPendingQuote({ serviceName: cat.title, subName: name, price });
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
          client: selectedClient,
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
      <div className="flex justify-between items-center mb-3">
        <div>
          <div className="text-sm text-gray-500">{category.code}</div>
          <h3 className="text-lg font-semibold text-gray-800">{category.title}</h3>
          <div className="text-sm text-primary font-medium mt-1">
            Prix de base: {category.basePrice} DH
          </div>
        </div>
        <div className="flex space-x-2">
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
          <div
            onClick={toggleOpen}
            className="text-primary font-bold cursor-pointer select-none"
          >
            {open ? "▲" : "▼"}
          </div>
        </div>
      </div>

      {open && (
        <div ref={subServiceRef} style={{ scrollMarginTop: '140px' }} className="mt-4 space-y-3 animate-fadeIn">
          <div className="mb-4 bg-white border-2 border-violet-deep rounded-xl p-4 flex items-center justify-between">
            <div className="font-semibold text-gray-800">{category.title}</div>
            <button onClick={() => onEdit(category)} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg">Ajouter Service</button>
          </div>
          <div className="text-sm text-gray-600 mb-2 font-medium">Prestations incluses :</div>
          {category.items.map((it) => (
            <div key={it.code} className="flex items-center justify-between px-3 py-2 rounded-md bg-white border-2 border-violet-deep">
              <div>
                <div className="text-sm text-gray-600 font-mono">{it.code}</div>
                <div className="text-gray-700 text-sm leading-relaxed">{it.title}</div>
              </div>
              <div className="flex items-center gap-3">
                {it.price && (
                  <div className="text-sm font-medium text-gray-800 bg-gray-50 px-2 py-1 rounded whitespace-nowrap">
                    {it.price} DH
                  </div>
                )}
                {showCreateQuoteButton && (
                  <button
                    type="button"
                    onClick={() => createQuoteFromItem(category, it)}
                    className="text-[12px] px-2 py-1 rounded border border-violet-deep text-violet-deep hover:bg-violet-deep hover:text-white transition"
                  >
                    Créer Devis
                  </button>
                )}
              </div>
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
    </div>
  );
}

function ModalCategory({ isOpen, onClose, onSave, initialData }) {
  const [code, setCode] = useState(initialData?.code || "");
  const [title, setTitle] = useState(initialData?.title || "");
  const [basePrice, setBasePrice] = useState(initialData?.basePrice || 0);
  const [items, setItems] = useState(initialData?.items || []);

  useEffect(() => {
    setCode(initialData?.code || "");
    setTitle(initialData?.title || "");
    setBasePrice(initialData?.basePrice || 0);
    setItems(initialData?.items || []);
  }, [initialData]);

  const handleAddItem = () => setItems([...items, { code: "", title: "", price: 0 }]);
  const handleRemoveItem = (index) => setItems(items.filter((_, i) => i !== index));
  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = field === "price" ? Number(value) : value;
    setItems(newItems);
  };

  const handleSubmit = () => {
    if (!code || !title) {
      alert("Code et titre requis !");
      return;
    }
    onSave({ code, title, basePrice, items });
  };

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-gray-800">
            {initialData ? "Modifier un service" : "Ajouter un service"}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl bg-gray-100 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
          >
            ×
          </button>
        </div>

        <div className="space-y-4">
          <input type="text" placeholder="Code" value={code} onChange={(e) => setCode(e.target.value)} className="w-full border px-3 py-2 rounded" />
          <input type="text" placeholder="Titre" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border px-3 py-2 rounded" />
          <input type="number" placeholder="Prix de base" value={basePrice} onChange={(e) => setBasePrice(Number(e.target.value))} className="w-full border px-3 py-2 rounded" />

          <div className="space-y-3">
            <h4 className="font-medium">Prestations détaillées :</h4>
            {items.map((it, index) => (
              <div key={index} className="flex space-x-2 items-center">
                <input type="text" placeholder="Code" value={it.code} onChange={(e) => handleItemChange(index, "code", e.target.value)} className="flex-1 border px-2 py-1 rounded" />
                <input type="text" placeholder="Titre" value={it.title} onChange={(e) => handleItemChange(index, "title", e.target.value)} className="flex-2 border px-2 py-1 rounded" />
                <input type="number" placeholder="Prix" value={it.price} onChange={(e) => handleItemChange(index, "price", e.target.value)} className="w-20 border px-2 py-1 rounded" />
                <button onClick={() => handleRemoveItem(index)} className="text-red-600 hover:text-red-800">×</button>
              </div>
            ))}
            <button onClick={handleAddItem} className="px-4 py-2 bg-primary text-white rounded hover:bg-blue-700 transition-colors">+ Ajouter prestation</button>
          </div>

          <div className="flex justify-end space-x-3 mt-4">
            <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Annuler</button>
            <button onClick={handleSubmit} className="px-4 py-2 bg-primary text-white rounded hover:bg-blue-700 transition-colors">Enregistrer</button>
          </div>
        </div>
      </div>
    </div>
  );
}


export default function MarketingDigitalPage() {
  const [catalogues, setCatalogues] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const heroRef = useRef(null);
  const [topService, setTopService] = useState(null);
  const [showEditSuccess, setShowEditSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const fetchCatalogues = async () => {
    const res = await fetch("http://localhost:5000/api/marketingdigital");
    const data = await res.json();
    setCatalogues(data);
  };

  useEffect(() => { fetchCatalogues(); }, []);

  const handleSave = async (catData) => {
    if (editingCat) {
      const res = await fetch(`http://localhost:5000/api/marketingdigital/${editingCat._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(catData),
      });
      if (res.ok) {
        fetchCatalogues();
        setModalOpen(false);
        setEditingCat(null);
        setSuccessMessage(`Service "${catData.title}" modifié avec succès`);
        setShowEditSuccess(true);
      }
    } else {
      const res = await fetch("http://localhost:5000/api/marketingdigital", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(catData),
      });
      if (res.ok) {
        fetchCatalogues();
        setModalOpen(false);
        setSuccessMessage(`Service "${catData.title}" ajouté avec succès`);
        setShowEditSuccess(true);
      }
    }
  };

  const handleDelete = (category) => {
    setCategoryToDelete(category);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!categoryToDelete) return;
    
    const res = await fetch(`http://localhost:5000/api/marketingdigital/${categoryToDelete._id}`, { method: "DELETE" });
    if (res.ok) {
      fetchCatalogues();
      setShowDeleteConfirm(false);
      setCategoryToDelete(null);
      setShowDeleteSuccess(true);
    } else {
      setShowDeleteConfirm(false);
      setCategoryToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setCategoryToDelete(null);
  };

  const handleEdit = (cat) => {
    setEditingCat(cat);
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
    <Header onglet="Marketing Digital" icon="MD">
      <div ref={heroRef}>
        <HeroSlider slides={[{ subtitle: "Marketing Digital: services et prestations détaillées." }]} className="h-56">
        
        </HeroSlider>
      </div>
      <div className="mt-6 max-w-7xl mx-auto">
        <div className="bg-gradient-to-r from-purple-50 to-pink-100 rounded-2xl p-6 mb-8">
  <div className="flex justify-between items-center flex-wrap gap-3">
    <h1 className="text-3xl font-bold text-gray-900">Marketing Digital</h1>

    <div className="flex flex-wrap gap-3 w-full sm:w-auto justify-end">
      <button
        onClick={() => setModalOpen(true)}
        className="bg-gradient-to-r from-purple-main to-pink-500 hover:from-purple-dark hover:to-pink-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 w-full sm:w-auto text-sm sm:text-base"
      >
        Ajouter Service
      </button>
    </div>
  </div>
</div>


        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {catalogues.map((cat) => (
            <CatalogueAccordeon key={cat._id} category={cat} onEdit={handleEdit} onDelete={handleDelete} onShowAtTop={handleShowAtTop} />
          ))}
          
        </div>
      </div>

      <ModalCategory
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingCat(null); }}
        onSave={handleSave}
        initialData={editingCat}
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

      {/* Delete Success Modal */}
      {showDeleteSuccess && (
        <SuccessModal
          title="Succès"
          description="Le service a été supprimé avec succès"
          type="success"
          onClose={() => setShowDeleteSuccess(false)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
            <div className="text-center">
              <h3 className="text-xl font-bold text-navy mb-2">Confirmer la suppression</h3>
              <p className="text-gray-700 mb-6">Voulez-vous vraiment supprimer le service "{categoryToDelete?.title}" ?</p>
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

      <style>{`
        .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </Header>
  );
}
