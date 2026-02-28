import React, { useState, useEffect } from 'react';
import axios from 'axios';

function DevisList() {
  const [devis, setDevis] = useState([]);

  useEffect(() => {
    const fetchDevis = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/devis');
        setDevis(response.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des devis', error);
      }
    };
    fetchDevis();
  }, []);

  return (
    <div className="p-6 bg-gray-50 rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-4">Liste des Devis</h2>
      {devis.length === 0 ? (
        <p>Aucun devis enregistré.</p>
      ) : (
        <ul className="space-y-4">
          {devis.map((d) => (
            <li key={d._id} className="p-4 border rounded bg-white">
              <h3 className="font-semibold">ID Devis: {d.idDevis}</h3>
              <p>Client: {d.clientName}</p>
              <p>Total: {d.total} DH</p>
              <p>Date: {new Date(d.createdAt).toLocaleDateString()}</p>
              <details>
                <summary>Services</summary>
                <ul>
                  {d.services.map((s, index) => (
                    <li key={index}>{s.name} - Quantité: {s.quantity} - Prix: {s.price} DH</li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default DevisList;