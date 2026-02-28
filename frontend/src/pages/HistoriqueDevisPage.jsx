import React, { useEffect, useState } from "react";
import Header from "../components/Header.jsx";
import { displayClientName } from "../utils";

export default function HistoriqueDevisPage() {
  const [devisList, setDevisList] = useState([]);
  const [selectedDevis, setSelectedDevis] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/devis")
      .then((res) => res.json())
      .then((data) => {
        console.log("📦 Données reçues :", data);
        // Trier les devis du plus récent au plus ancien
        const sorted = data.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setDevisList(sorted);
      })
      .catch((err) => console.error("Erreur de récupération des devis:", err));
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Header onglet="Historique des Devis" icon="📄">
        <div className="px-4 sm:px-6 py-6 bg-white min-h-screen">
          <div className="w-full mx-auto max-w-6xl">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">
              Historique des Devis
            </h1>

            {devisList.length === 0 ? (
              <div className="text-center text-gray-500 mt-12">
                Aucun devis enregistré pour le moment.
              </div>
            ) : (
              <div className="overflow-x-auto bg-white rounded-lg shadow">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-100 border-b">
                      <th className="p-3">#</th>
                      <th className="p-3">Client</th>
                      <th className="p-3">Service</th>
                      <th className="p-3">Durée</th>
                      <th className="p-3">Niveau</th>
                      <th className="p-3">Montant total</th>
                      <th className="p-3">Numéro devis</th>
                      <th className="p-3">Date</th>
                      <th className="p-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {devisList.map((devis, index) => (
                      <tr key={devis._id} className="border-b hover:bg-gray-50">
                        <td className="p-3 font-semibold">{index + 1}</td>
                        <td className="p-3">{displayClientName(devis.clientName, devis.clientCompany)}</td>
                        <td className="p-3">{devis.serviceTitle}</td>
                        <td className="p-3">{devis.durationWeeks} semaines</td>
                        <td className="p-3">{devis.level}</td>
                        <td className="p-3 font-bold text-blue-700">
                          {devis.totalPrice} DH
                        </td>
                        <td className="p-3 text-gray-600">{devis.number}</td>
                        <td className="p-3 text-gray-500">
                          {new Date(devis.createdAt).toLocaleDateString("fr-FR")}
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => setSelectedDevis(devis)}
                            className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                          >
                            Voir détails
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 🔍 Détails du devis sélectionné */}
            {selectedDevis && (
              <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-2xl relative">
                  <button
                    onClick={() => setSelectedDevis(null)}
                    className="absolute top-3 right-3 text-2xl font-bold text-gray-600 hover:text-red-500"
                  >
                    ×
                  </button>

                  <h2 className="text-2xl font-bold mb-4 text-blue-700">
                    {selectedDevis.number}
                  </h2>
                  <p>
                    <strong>Client :</strong>{' '}{displayClientName(selectedDevis.clientName, selectedDevis.clientCompany)}
                  </p>
                  <p>
                    <strong>Service :</strong> {selectedDevis.serviceTitle}
                  </p>
                  <p>
                    <strong>Niveau :</strong> {selectedDevis.level}
                  </p>
                  <p>
                    <strong>Durée :</strong> {selectedDevis.durationWeeks} semaines
                  </p>
                  <p>
                    <strong>Prix de base :</strong> {selectedDevis.basePrice} DH
                  </p>
                  <p>
                    <strong>Total :</strong> {selectedDevis.totalPrice} DH
                  </p>

                  <h3 className="mt-4 font-semibold text-gray-700">Détails :</h3>
                  <ul className="list-disc pl-6 text-gray-600">
                    {selectedDevis.details?.map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </Header>
    </div>
  );
}
