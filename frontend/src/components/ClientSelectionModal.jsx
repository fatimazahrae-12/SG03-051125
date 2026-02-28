import React, { useState, useEffect } from "react";
import { authFetch } from "../utils/authFetch";

const ClientSelectionModal = ({ clientType, onClose, onSelectClient }) => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await authFetch("http://localhost:5000/api/clients");
        if (response.ok) {
          const data = await response.json();
          // Filter clients by type
          const filteredClients = data.filter(client =>
            client.type === clientType
          );
          setClients(filteredClients);
        }
      } catch (error) {
        console.error("Error fetching clients:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchClients();
  }, [clientType]);

  const filteredClients = clients.filter(client => {
    const term = searchTerm.toLowerCase();
    if (clientType === 'individual') {
      return client.name && client.name.toLowerCase().includes(term);
    } else {
      return client.entreprise && client.entreprise.toLowerCase().includes(term);
    }
  });

  const getClientDisplayName = (client) => {
    if (clientType === 'individual') {
      return client.name;
    } else {
      return client.entreprise;
    }
  };

  const getClientSubtitle = (client) => {
    if (clientType === 'individual') {
      return client.email || 'Aucun email';
    } else {
      return `${client.ice || 'ICE non spécifié'} • ${client.rc || 'RC non spécifié'}`;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl shadow-xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-navy">
            Sélectionner un client {clientType === 'individual' ? 'particulier' : 'entreprise'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">✕</button>
        </div>

        <div className="p-6 flex-1 overflow-hidden flex flex-col">
          {/* Search Bar */}
          <div className="mb-4">
            <input
              type="text"
              placeholder={`Rechercher ${clientType === 'individual' ? 'par nom' : 'par entreprise'}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Clients List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="text-center py-8">
                <div className="text-gray-600">Chargement des clients...</div>
              </div>
            ) : filteredClients.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-gray-600">
                  {searchTerm
                    ? `Aucun client trouvé pour "${searchTerm}"`
                    : `Aucun client ${clientType === 'individual' ? 'particulier' : 'entreprise'} trouvé`
                  }
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredClients.map((client) => (
                  <div
                    key={client._id || client.id}
                    onClick={() => onSelectClient(client)}
                    className="border border-gray-200 rounded-lg p-4 hover:border-primary hover:bg-primary/5 cursor-pointer transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            clientType === 'individual' ? 'bg-blue-100' : 'bg-green-100'
                          }`}>
                            <i className={`text-lg ${
                              clientType === 'individual' ? 'ri-user-line text-blue-600' : 'ri-building-line text-green-600'
                            }`}></i>
                          </div>
                          <div>
                            <div className="font-semibold text-navy">
                              {getClientDisplayName(client)}
                            </div>
                            <div className="text-sm text-violet-deep">
                              {getClientSubtitle(client)}
                            </div>
                            {client.phone && (
                              <div className="text-sm text-gray-600">
                                📞 {client.phone}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="text-primary font-medium">
                        Sélectionner →
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-gray-200 flex justify-start">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              ← Retour
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientSelectionModal;
