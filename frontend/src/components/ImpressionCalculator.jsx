import React, { useState } from "react";
import DevisModel from "./DevisModel.jsx"; 

export default function ImpressionCalculator({ services, onClose }) {
  const [selectedService, setSelectedService] = useState(null);
  const [selectedPack, setSelectedPack] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [clientName, setClientName] = useState("");
  const [showModel, setShowModel] = useState(false);

  const totalPrice = selectedPack ? selectedPack.basePrice * quantity : 0;

const selectedServices = selectedPack
  ? [{
      name: `${selectedService.name} - ${selectedPack.title}`,
      price: selectedPack.basePrice,
      quantity: quantity
    }]
  : [];


  return (
    <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-auto relative animate-scaleIn">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-2xl font-bold text-gray-500 hover:text-red-500 transition-colors duration-200 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
      >
        ×
      </button>

      <div className="space-y-6">
        <div className="text-center mb-2">
          <h2 className="text-2xl font-bold text-gray-800">Calculateur Impression</h2>
        </div>

        {/* Nom client */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nom du client
          </label>
          <input
            type="text"
            placeholder="Entrez le nom du client"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
          />
        </div>

        {/* Type de service */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type de service
          </label>
          <select
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 bg-white"
            onChange={(e) => {
              const service = services.find((s) => s.name === e.target.value);
              setSelectedService(service);
              setSelectedPack(null);
            }}
          >
            <option value="">Choisir un type de service</option>
            {services.map((s, i) => (
              <option key={i} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Pack */}
        {selectedService && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pack
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 bg-white"
              onChange={(e) => {
                const pack = selectedService.packs.find((p) => p.title === e.target.value);
                setSelectedPack(pack);
              }}
            >
              <option value="">Choisir un pack</option>
              {selectedService.packs.map((p, i) => (
                <option key={i} value={p.title}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Quantité */}
        {selectedPack && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantité
            </label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            />
          </div>
        )}

        {/* Total */}
        <div className="bg-gradient-to-r from-primary to-blue-600 p-6 rounded-xl text-center text-white shadow-lg">
          <p className="text-sm opacity-90">Estimation du coût</p>
          <p className="text-3xl font-bold mt-1">{totalPrice} DH</p>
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

      {showModel && (
        <DevisModel
          autoGeneratePDF
          onClose={() => setShowModel(false)}
          client={{ name: clientName }}
          services={selectedServices}
        />
      )}
    </div>
  );
}
