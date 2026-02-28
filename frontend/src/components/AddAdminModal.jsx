import React, { useState } from "react";

const AddAdminModal = ({ onClose, onSubmit, initialData = null }) => {
  const [name, setName] = useState(initialData?.name || "");
  const [ email, setEmail ] = useState(initialData?.email || "");
  const [password, setPassword] = useState("");

  const generatePassword = () => {
    // Génère un mot de passe aléatoire de 8 caractères
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let generatedPassword = "";
    for (let i = 0; i < 8; i++) {
      generatedPassword += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(generatedPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email) return;

    const admin = { id: initialData?._id };

    // On ajoute uniquement les champs modifiés (ou nouveaux)
    if (!initialData || name !== initialData.name) admin.name = name;
    if (!initialData || email !== initialData.email) admin.email = email;

    if (password) {
      admin.password = password;
    }

    await onSubmit(admin);
      onClose();
    }


  return (
    <div className="fixed inset-0 bg-navy/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-navy">{initialData ? "Modifier l'Admin" : "Ajouter un Admin"}</h3>
          <button onClick={onClose} className="text-violet-deep hover:text-primary">
            <i className="ri-close-line ri-lg"></i>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-violet-deep mb-2">Nom complet</label>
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
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Ex : exemple@domaine.com"
              className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-violet-deep mb-2">
              Mot de passe
              <button
                type="button"
                onClick={generatePassword}
                className="ml-2 text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded hover:bg-blue-200"
              >
                Générer
              </button>
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                required={!initialData}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mot de passe pour l'Admin"
                className="flex-1 border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Le mot de passe sera visible une seule fois à la création
            </p>
          </div>          

          <div className="flex justify-end space-x-3 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 border border-primary/20 text-violet-deep rounded-button hover:bg-primary/5">
              Annuler
            </button>
            <button type="submit" className="px-4 py-2 bg-primary text-white rounded-button hover:bg-secondary">
              {initialData ? "Modifier" : "Ajouter"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddAdminModal;
