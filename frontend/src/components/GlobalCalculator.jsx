import React, { useState, useEffect } from "react";
import DevisModel from "./DevisModel.jsx";
function GlobalCalculator({ services, onSelectionChange, onTotalChange }) {
  const [selectedPacks, setSelectedPacks] = useState({});
  const [showDevis, setShowDevis] = useState(false);
  const [clientName, setClientName] = useState(""); 

  // ✅ Gestion du checkbox
  const handleCheck = (serviceName, packTitle, price, checked) => {
    setSelectedPacks((prev) => {
      const newSelected = { ...prev };
      const key = `${serviceName}-${packTitle}`;
      if (checked) {
        newSelected[key] = { serviceName, packTitle, price, quantity: 1 };
      } else {
        delete newSelected[key];
      }
      return newSelected;
    });
  };

  // ✅ Gestion de la quantité
  const handleQuantityChange = (key, value) => {
    const quantity = Math.max(1, parseInt(value) || 1);
    setSelectedPacks((prev) => ({
      ...prev,
      [key]: { ...prev[key], quantity },
    }));
  };

  // ✅ Calcul du total
  const total = Object.values(selectedPacks).reduce(
    (sum, pack) => sum + pack.price * pack.quantity,
    0
  );

  // ✅ Envoi des données au parent
  useEffect(() => {
    if (onSelectionChange) onSelectionChange(Object.values(selectedPacks));
    if (onTotalChange) onTotalChange(total);
  }, [selectedPacks, total, onSelectionChange, onTotalChange]);

  // 🔄 Réinitialiser
  const handleReset = () => {
    setSelectedPacks({});
    setClientName("");
  };

  // 📄 Télécharger le devis
  const handleDownloadPDF = () => {
    if (Object.keys(selectedPacks).length === 0) {
      alert("Veuillez sélectionner au moins un service avant de générer le devis.");
      return;
    }
    if (!clientName.trim()) {
      alert("Veuillez entrer le nom du client avant de générer le devis.");
      return;
    }
    setShowDevis(true);
  };

  return (
    <div className="p-6 bg-gray-50 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Calculateur Global</h2>

      {/* ✅ Champ Nom du client */}
      <div className="mb-4">
        <label className="block text-gray-700 font-medium mb-1">
          Nom du client :
        </label>
        <input
          type="text"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          placeholder="Entrez le nom du client"
          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring focus:ring-blue-300 outline-none"
        />
      </div>

      <div>
        {services.map((service, sIndex) => (
          <div key={sIndex} className="mb-6">
            <h3 className="font-semibold text-xl mb-2">{service.name}</h3>
            <div className="space-y-2">
              {service.packs.map((pack, pIndex) => {
                const key = `${service.name}-${pack.title}`;
                const isChecked = !!selectedPacks[key];
                return (
                  <div
                    key={pIndex}
                    className="flex justify-between items-center p-3 border rounded bg-white"
                  >
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) =>
                          handleCheck(
                            service.name,
                            pack.title,
                            pack.basePrice,
                            e.target.checked
                          )
                        }
                      />
                      <span>{pack.title}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {isChecked && (
                        <input
                          type="number"
                          min="1"
                          value={selectedPacks[key].quantity}
                          onChange={(e) =>
                            handleQuantityChange(key, e.target.value)
                          }
                          className="w-16 px-2 py-1 border rounded"
                        />
                      )}
                      <span className="font-bold">{pack.basePrice} DH</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        <div className="mt-6 text-right text-xl font-bold">
          Total : {total} DH
        </div>
      </div>

      {/* ✅ Boutons */}
      <div className="mt-4 flex justify-end space-x-3">
        <button
          onClick={handleReset}
          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md"
        >
          Réinitialiser
        </button>

        <button
          onClick={handleDownloadPDF}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          Télécharger le Devis (PDF)
        </button>
      </div>
       
      {/* ✅ Affichage du devis */}
 {showDevis && (
  <DevisModel
    autoGeneratePDF={true}
    services={Object.values(selectedPacks).map((s) => ({
      name: s.packTitle || s.serviceName || "Service",
      quantity: s.quantity || 1,
      price: s.price || s.basePrice || 0,
    }))}
    client={{ name: clientName }}
    idDevis={`DEV-${String(Math.floor(Math.random() * 1000)).padStart(4, '0')}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`}
    idCmd={`CMD-${Math.floor(Math.random() * 10000)}`}
    onClose={() => setShowDevis(false)}
  />
)}
    </div>
  );
}

export default GlobalCalculator;
