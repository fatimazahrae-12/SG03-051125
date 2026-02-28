import React, { useState } from "react";

const AddClientModal = ({ onClose, onSubmit, initialData = null }) => {
  const [clientType, setClientType] = useState(initialData?.type || null);
  const [name, setName] = useState(initialData?.name || "");
  const [entreprise, setEntreprise] = useState(initialData?.entreprise || "");
  const [ice, setIce] = useState(initialData?.ice || "");
  const [rc, setRc] = useState(initialData?.rc || "");
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [email, setEmail] = useState(initialData?.email || "");
  const [adresse, setAdresse] = useState(initialData?.adresse || "");

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation based on client type
    if (clientType === "individual") {
      if (!name || !phone) return;
    } else if (clientType === "company") {
      if (!entreprise || !ice || !rc || !email || !phone) return;
    }

    const client = {
      id: initialData?._id,
      type: clientType,
      ...(clientType === "individual" && { name }),
      ...(clientType === "company" && { entreprise, ice, rc }),
      phone,
      email,
      adresse,
      createdAt: initialData?.createdAt || new Date().toISOString(),
      commandes: initialData?.commandes || []
    };

    await onSubmit(client);
    onClose();
  }



  return (
    <div className="fixed inset-0 bg-navy/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-navy">
            {initialData ? "Modifier le client" : "Ajouter un client"}
          </h3>
          <button onClick={onClose} className="text-violet-deep hover:text-primary">
            <i className="ri-close-line ri-lg"></i>
          </button>
        </div>
        {!initialData && clientType === "individual" && (
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                  <i className="ri-user-line text-white"></i>
                </div>
                <div>
                  <h4 className="font-semibold text-navy">Client Particulier</h4>
                  <p className="text-sm text-violet-deep">Pour les particuliers</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setClientType(null)}
                className="text-sm text-primary hover:text-secondary underline"
              >
                Changer de type
              </button>
            </div>
          </div>
        )}

        {!initialData && clientType === "company" && (
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                  <i className="ri-building-line text-white"></i>
                </div>
                <div>
                  <h4 className="font-semibold text-navy">Client Entreprise</h4>
                  <p className="text-sm text-violet-deep">Pour les entreprises et sociétés commerciales</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setClientType(null)}
                className="text-sm text-primary hover:text-secondary underline"
              >
                Changer de type
              </button>
            </div>
          </div>
        )}

        {!initialData && !clientType && (
          <div className="mb-6">
            <div className="text-center mb-4">
              <h4 className="text-lg font-semibold text-navy mb-2">Sélectionnez le type de client</h4>
              <p className="text-sm text-violet-deep">Choisissez le type de client</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Individual Client Card */}
              <div
                onClick={() => setClientType("individual")}
                className="cursor-pointer border-2 border-gray-200 hover:border-primary/50 rounded-lg p-4 transition-all hover:shadow-md"
              >
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center bg-gray-100 text-gray-600 hover:bg-primary hover:text-white transition-colors">
                    <i className="ri-user-line text-xl"></i>
                  </div>
                  <h5 className="font-semibold text-navy mb-2">Client Particulier</h5>
                  <p className="text-sm text-violet-deep">
                    Pour les particuliers
                  </p>
                </div>
              </div>

              {/* Company Client Card */}
              <div
                onClick={() => setClientType("company")}
                className="cursor-pointer border-2 border-gray-200 hover:border-primary/50 rounded-lg p-4 transition-all hover:shadow-md"
              >
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center bg-gray-100 text-gray-600 hover:bg-primary hover:text-white transition-colors">
                    <i className="ri-building-line text-xl"></i>
                  </div>
                  <h5 className="font-semibold text-navy mb-2">Client Entreprise</h5>
                  <p className="text-sm text-violet-deep">
                    Pour les entreprises et sociétés commerciales
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {(clientType || initialData) && (
          <form onSubmit={handleSubmit} className="space-y-4 mt-6">
          {clientType === "individual" ? (
            // Individual client form
            <>
              <div>
                <label className="block text-sm font-medium text-violet-deep mb-2">
                  Nom complet <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex : Claire Martin"
                  className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-violet-deep mb-2">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ex : client@mail.com"
                  className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-violet-deep mb-2">
                  Téléphone <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ex : +212 6 12 34 56 78"
                  className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-violet-deep mb-2">Adresse</label>
                <textarea
                  value={adresse}
                  onChange={(e) => setAdresse(e.target.value)}
                  placeholder="Ex : 15 Rue de la Paix, Casablanca"
                  className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
                  rows="3"
                />
              </div>
            </>
          ) : (
            // Company client form
            <>
              <div>
                <label className="block text-sm font-medium text-violet-deep mb-2">
                  Nom de l'entreprise <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={entreprise}
                  onChange={(e) => setEntreprise(e.target.value)}
                  placeholder="Ex : Violet Vision SARL"
                  className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-violet-deep mb-2">
                  ICE (Identifiant Commun de l'Entreprise) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={ice}
                  onChange={(e) => setIce(e.target.value)}
                  placeholder="Ex : 123456789000000"
                  className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-violet-deep mb-2">
                  RC (Registre du Commerce) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={rc}
                  onChange={(e) => setRc(e.target.value)}
                  placeholder="Ex : 12345"
                  className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-violet-deep mb-2">
                  Email <span className="text-red-500"></span>
                </label>
                <input
                  type="email"
                  
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ex : contact@entreprise.com"
                  className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-violet-deep mb-2">
                  Téléphone <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ex : +212 6 12 34 56 78"
                  className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-violet-deep mb-2">Adresse</label>
                <textarea
                  value={adresse}
                  onChange={(e) => setAdresse(e.target.value)}
                  placeholder="Ex : 15 Rue de la Paix, Casablanca"
                  className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
                  rows="3"
                />
              </div>
            </>
          )}
          <div className="flex justify-end space-x-3 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-primary/20 text-violet-deep rounded-button hover:bg-primary/5">
              Annuler
            </button>
            <button type="submit" className="px-4 py-2 bg-primary text-white rounded-button hover:bg-secondary">
              {initialData ? "Modifier" : "Ajouter"}
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  );
};

export default AddClientModal;
