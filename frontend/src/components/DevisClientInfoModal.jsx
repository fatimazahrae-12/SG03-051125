import React, { useState, useEffect } from "react";
import { authFetch } from "../utils/authFetch";

const DevisClientInfoModal = ({ onClose, onSubmit, isLoading = false }) => {
  const [name, setName] = useState("");
  const [cin, setCin] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [entreprise, setEntreprise] = useState("");
  const [adresse, setAdresse] = useState("");
  const [existingClients, setExistingClients] = useState([]);
  const [showExistingClients, setShowExistingClients] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Fetch existing clients
    const fetchClients = async () => {
      try {
        const res = await authFetch("http://localhost:5000/api/customers", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });
        if (res && res.ok) {
          const data = await res.json();
          setExistingClients(data || []);
        }
      } catch (error) {
        console.error("Error fetching clients:", error);
      }
    };
    fetchClients();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = "Le nom est requis";
    if (!email.trim()) newErrors.email = "L'email est requis";
    if (!phone.trim()) newErrors.phone = "Le téléphone est requis";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSelectExistingClient = (client) => {
    setName(client.name);
    setCin(client.cin || "");
    setEmail(client.email);
    setPhone(client.phone);
    setEntreprise(client.entreprise || "");
    setAdresse(client.adresse || "");
    setShowExistingClients(false);
    setSearchQuery("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Form submitted");
    
    if (!validateForm()) {
      console.log("Form validation failed");
      return;
    }

    const clientData = {
      name: name.trim(),
      cin: cin.trim(),
      email: email.trim(),
      phone: phone.trim(),
      entreprise: entreprise.trim(),
      adresse: adresse.trim(),
    };

    console.log("Client data:", clientData);
    const existingClient = existingClients.find(
      (c) => c.email.toLowerCase() === clientData.email.toLowerCase()
    );

    console.log("Existing client found:", existingClient);
    let savedClient = null;

    if (existingClient) {
      // Update existing client
      try {
        const res = await authFetch(
          `http://localhost:5000/api/customer/${existingClient._id}`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(clientData),
          }
        );
        if (!res || !res.ok) {
          const errorData = res ? await res.json() : { message: "Erreur réseau" };
          throw new Error(errorData.message || "Erreur lors de la mise à jour du client");
        }
        savedClient = await res.json();
        console.log("Client updated:", savedClient);
      } catch (error) {
        console.error("Error updating client:", error);
        setErrors({ submit: error.message || "Erreur lors de la mise à jour du client" });
        return;
      }
    } else {
      // Create new client
      try {
        const res = await authFetch("http://localhost:5000/api/customers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(clientData),
        });
        if (!res || !res.ok) {
          const errorData = res ? await res.json() : { message: "Erreur réseau" };
          throw new Error(errorData.message || "Erreur lors de la création du client");
        }
        savedClient = await res.json();
        console.log("Client saved:", savedClient);
      } catch (error) {
        console.error("Error creating client:", error);
        setErrors({ submit: error.message || "Erreur lors de la création du client" });
        return;
      }
    }

    console.log("Final savedClient:", savedClient);
    if (savedClient) {
      console.log("Calling onSubmit with client:", savedClient);
      onSubmit(savedClient);
    } else {
      setErrors({ submit: "Erreur: Aucune réponse du serveur" });
    }
  };

  const filteredClients = existingClients.filter(
    (client) =>
      client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-md shadow-xl">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-navy">Informations du Client</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {errors.submit && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
              {errors.submit}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Client existant */}
            <div>
              <label className="block text-sm font-medium text-navy mb-2">
                Ou sélectionner un client existant
              </label>
              <button
                type="button"
                onClick={() => setShowExistingClients(!showExistingClients)}
                className="w-full px-4 py-2 border border-primary/20 text-primary rounded-lg hover:bg-primary/5 transition"
              >
                {showExistingClients ? "Masquer les clients" : "Afficher les clients existants"}
              </button>

              {showExistingClients && (
                <div className="mt-3 space-y-2">
                  <input
                    type="text"
                    placeholder="Rechercher un client..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <div className="border border-primary/20 rounded-lg max-h-48 overflow-y-auto">
                    {filteredClients.length > 0 ? (
                      filteredClients.map((client) => (
                        <button
                          key={client._id}
                          type="button"
                          onClick={() => handleSelectExistingClient(client)}
                          className="w-full text-left px-3 py-2 hover:bg-primary/10 transition border-b last:border-b-0"
                        >
                          <div className="font-medium text-navy">{client.name}</div>
                          <div className="text-xs text-gray-600">{client.email}</div>
                        </button>
                      ))
                    ) : (
                      <div className="px-3 py-2 text-gray-500 text-sm">Aucun client trouvé</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <hr className="my-4" />

            {/* Nom */}
            <div>
              <label className="block text-sm font-medium text-navy mb-2">
                Nom complet *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors({ ...errors, name: "" });
                }}
                placeholder="Ex : Claire Martin"
                className={`w-full border rounded-lg p-2 text-navy focus:outline-none focus:ring-2 ${
                  errors.name
                    ? "border-red-500 focus:ring-red-200"
                    : "border-primary/20 focus:ring-primary/20"
                }`}
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            {/* CIN */}
            <div>
              <label className="block text-sm font-medium text-navy mb-2">
                CIN (Carte d'Identité Nationale)
              </label>
              <input
                type="text"
                value={cin}
                onChange={(e) => setCin(e.target.value)}
                placeholder="Ex : AB123456"
                className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-navy mb-2">
                Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: "" });
                }}
                placeholder="Ex : client@mail.com"
                className={`w-full border rounded-lg p-2 text-navy focus:outline-none focus:ring-2 ${
                  errors.email
                    ? "border-red-500 focus:ring-red-200"
                    : "border-primary/20 focus:ring-primary/20"
                }`}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
            </div>

            {/* Téléphone */}
            <div>
              <label className="block text-sm font-medium text-navy mb-2">
                Téléphone *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (errors.phone) setErrors({ ...errors, phone: "" });
                }}
                placeholder="Ex : +212 6 12 34 56 78"
                className={`w-full border rounded-lg p-2 text-navy focus:outline-none focus:ring-2 ${
                  errors.phone
                    ? "border-red-500 focus:ring-red-200"
                    : "border-primary/20 focus:ring-primary/20"
                }`}
              />
              {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
            </div>

            {/* Entreprise */}
            <div>
              <label className="block text-sm font-medium text-navy mb-2">
                Entreprise
              </label>
              <input
                type="text"
                value={entreprise}
                onChange={(e) => setEntreprise(e.target.value)}
                placeholder="Ex : Violet Vision"
                className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Adresse */}
            <div>
              <label className="block text-sm font-medium text-navy mb-2">
                Adresse
              </label>
              <input
                type="text"
                value={adresse}
                onChange={(e) => setAdresse(e.target.value)}
                placeholder="Ex : 15 Rue de la Paix, Casablanca"
                className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>

            {/* Boutons */}
            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-primary/20 text-navy rounded-lg hover:bg-primary/5 transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition disabled:opacity-50"
              >
                {isLoading ? "Chargement..." : "Continuer"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DevisClientInfoModal;
