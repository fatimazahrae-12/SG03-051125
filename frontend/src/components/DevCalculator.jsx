import React, { useState } from "react";
import DevisModel from "../components/DevisModel.jsx";

function DevCalculator({ services }) {
  const [selectedService, setSelectedService] = useState(null);
  const [duration, setDuration] = useState(1);
  const [level, setLevel] = useState("Débutant");
  const [clientName, setClientName] = useState("");
  const [showDevis, setShowDevis] = useState(false);

  const levelMultiplier = {
    Débutant: 1,
    Intermédiaire: 1.5,
    Avancé: 2,
  };

  const basePrice = selectedService ? selectedService.basePrice || 100 : 0;
  const totalPrice = Math.round(basePrice * duration * (levelMultiplier[level] || 1));

  const handleDownload = () => {
    if (!clientName || !selectedService) {
      alert("Veuillez remplir le nom du client et choisir un service.");
      return;
    }
    setShowDevis(true);
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-2">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Préparation de devis</h2>
      </div>

      <div className="space-y-4">
        <input
          type="text"
          placeholder="Nom du client"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-transparent text-sm sm:text-base"
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Type de site ou application
          </label>
          <select
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-transparent text-sm sm:text-base"
            onChange={(e) => {
              const service = services.find((s) => s.title === e.target.value);
              setSelectedService(service);
            }}
          >
            <option value="">Choisir un type de site ou application</option>
            {services.map((s, i) => (
              <option key={i} value={s.title}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Durée estimée (semaines)
          </label>
          <input
            type="number"
            min="1"
            max="12"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-transparent text-sm sm:text-base"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Niveau de complexité
          </label>
          <select
            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-transparent text-sm sm:text-base"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="Débutant">Débutant (HTML/CSS simple)</option>
            <option value="Intermédiaire">Intermédiaire (JS, PHP, MySQL)</option>
            <option value="Avancé">Avancé (React, Laravel, Node.js)</option>
          </select>
        </div>

        <div className="bg-gradient-to-r from-primary to-blue-600 p-4 rounded-xl text-center text-white shadow-lg">
          <p className="text-sm opacity-90">Estimation du coût</p>
          <p className="text-2xl sm:text-3xl font-bold mt-1">{totalPrice} DH</p>
        </div>

        <button
          onClick={handleDownload}
          className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-3 rounded-lg w-full flex items-center justify-center space-x-2 transition-all duration-200 shadow-md hover:shadow-lg mt-4 text-sm sm:text-base"
        >
          <span>Télécharger le devis</span>
        </button>
      </div>

      {/* Pop-up du Devis */}
      {showDevis && (
        <DevisModel
          autoGeneratePDF={true}
          onClose={() => setShowDevis(false)}
          idDevis={`DEV-${String(Math.floor(Math.random() * 1000)).padStart(4, '0')}-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`}
          client={{ name: clientName }}
          services={[
            {
              name: selectedService?.title,
              quantity: duration,
              price: totalPrice / duration,
            },
          ]}
        />
      )}
    </div>
  );
}

export default DevCalculator;
