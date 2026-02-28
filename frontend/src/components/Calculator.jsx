import React, { useState } from "react";

export default function Calculator({ services, onPrepareDevis }) {
  const [selectedService, setSelectedService] = useState(null);
  const [selectedPack, setSelectedPack] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const totalPrice = selectedPack ? selectedPack.basePrice * quantity : 0;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 text-center">Calculateur Impression</h2>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Type de service</label>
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
              <option key={i} value={s.name}>{s.name}</option>
            ))}
          </select>
        </div>

        {selectedService && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Pack</label>
            <select
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200 bg-white"
              onChange={(e) => {
                const pack = selectedService.packs.find((p) => p.title === e.target.value);
                setSelectedPack(pack);
              }}
            >
              <option value="">Choisir un pack</option>
              {selectedService.packs.map((p, i) => (
                <option key={i} value={p.title}>{p.title}</option>
              ))}
            </select>
          </div>
        )}

        {selectedPack && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quantité</label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
            />
          </div>
        )}

        <div className="bg-gradient-to-r from-primary to-blue-600 p-6 rounded-xl text-center text-white shadow-lg">
          <p className="text-sm opacity-90">Estimation du coût</p>
          <p className="text-3xl font-bold mt-1">{totalPrice} DH</p>
        </div>

        {selectedPack && (
          <button
            onClick={() =>
              onPrepareDevis({
                service: selectedService,
                pack: selectedPack,
                quantity,
                total: totalPrice,
              })
            }
            className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-3 rounded-lg w-full flex items-center justify-center space-x-2 transition-all duration-200 shadow-md hover:shadow-lg text-sm sm:text-base"
          >
            Préparer Devis
          </button>
        )}
      </div>
    </div>
  );
}
