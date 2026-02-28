import React, { useState } from "react";
import DevisModel from "./DevisModel.jsx"; 

export default function MarketingDigitalCalculator({ catalog, isOpen, onClose }) {
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [clientName, setClientName] = useState("");
  const [showModel, setShowModel] = useState(false);

  const toggleCategory = (cat) => {
    if (selectedCategories.includes(cat.code)) {
      setSelectedCategories(selectedCategories.filter((c) => c !== cat.code));
      setSelectedItems(selectedItems.filter((i) => !cat.items.some(ci => ci.code === i)));
    } else {
      setSelectedCategories([...selectedCategories, cat.code]);
    }
  };

  const toggleItem = (code) => {
    if (selectedItems.includes(code)) {
      setSelectedItems(selectedItems.filter((i) => i !== code));
    } else {
      setSelectedItems([...selectedItems, code]);
    }
  };

  const resetCalculator = () => {
    setSelectedCategories([]);
    setSelectedItems([]);
    setClientName("");
  };

  const categoriesSelectedObjects = catalog.filter((c) => selectedCategories.includes(c.code));

  const total = categoriesSelectedObjects.reduce((sum, c) => sum + (c.basePrice || 0), 0)
    + selectedItems.reduce((s, code) => {
      const found = catalog.flatMap(cat => cat.items).find(it => it.code === code);
      return s + (found ? found.price || 0 : 0);
    }, 0);

const selectedServices = [
  // Catégories sélectionnées
  ...categoriesSelectedObjects.map(c => ({
    name: c.title,             
    price: c.basePrice || 0,   
    type: "Service principal",
  })),

  // Prestations sélectionnées
  ...selectedItems.map(code => {
    const found = catalog.flatMap(cat => cat.items).find(it => it.code === code);
    return found
      ? { name: found.title, price: found.price || 0, type: "Prestation" }
      : null;
  }).filter(Boolean),
];


  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fadeIn">
        <div className="bg-white rounded-2xl shadow-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-800">Calculateur - Marketing Digital</h3>
            <button 
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl bg-gray-100 hover:bg-gray-200 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
            >
              ×
            </button>
          </div>

          {/* Champ Nom client */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Nom du client</label>
            <input
              type="text"
              placeholder="Entrez le nom du client"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-primary outline-none"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Catégories */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Services ({selectedCategories.length})
              </label>
              <div className="space-y-3 max-h-96 overflow-auto pr-2">
                {catalog.map((cat) => (
                  <label key={cat._id} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer ${selectedCategories.includes(cat.code) ? 'border-primary bg-blue-50' : 'border-gray-200 bg-gray-50 hover:bg-gray-100'}`}>
                    <div className="flex items-center space-x-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat.code)}
                        onChange={() => toggleCategory(cat)}
                        className="h-4 w-4 text-primary border-gray-300 rounded"
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-800">{cat.title}</div>
                        <div className="text-xs text-gray-500 mt-1">{cat.code}</div>
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-gray-700">{cat.basePrice} DH</div>
                  </label>
                ))}
              </div>
            </div>

            {/* Prestations */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Prestations ({selectedItems.length})
              </label>
              <div className="space-y-3 max-h-96 overflow-auto pr-2">
                {catalog.flatMap(c => c.items).map((it) => (
                  <label key={it.code} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer ${selectedItems.includes(it.code) ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-gray-50 hover:bg-gray-100'}`}>
                    <div className="flex items-center space-x-3 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedItems.includes(it.code)}
                        onChange={() => toggleItem(it.code)}
                        className="h-4 w-4 text-green-600 border-gray-300 rounded"
                      />
                      <div className="flex-1">
                        <div className="text-sm text-gray-800 leading-tight">{it.title}</div>
                        <div className="text-xs text-gray-500 mt-1 font-mono">{it.code}</div>
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-gray-700 whitespace-nowrap">{it.price} DH</div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Total */}
          <div className="mt-6 p-4 bg-gradient-to-r from-primary to-blue-600 rounded-lg text-white">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-sm opacity-90">Total estimé</div>
                <div className="text-3xl font-bold mt-1">{total} DH</div>
                <div className="text-xs opacity-80 mt-1">{selectedCategories.length} service(s) • {selectedItems.length} prestation(s)</div>
              </div>
              <button
                onClick={resetCalculator}
                className="px-4 py-2 bg-white text-primary rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium"
              >
                Réinitialiser
              </button>
            </div>
          </div>

          {/* Bouton Devis */}
          <button
            onClick={() => {
              if (!clientName.trim()) {
                alert("Veuillez saisir le nom du client avant de générer le devis.");
                return;
              }
              setShowModel(true);
            }}
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-3 rounded-lg w-full flex items-center justify-center space-x-2 transition-all duration-200 shadow-md hover:shadow-lg mt-4 text-sm sm:text-base"
          >
            <span>Télécharger le devis</span>
          </button>
        </div>
      </div>

      {showModel && (
        <DevisModel
          autoGeneratePDF
          onClose={() => setShowModel(false)}
          client={{ name: clientName }}
          services={selectedServices}
        />
      )}
    </>
  );
}
