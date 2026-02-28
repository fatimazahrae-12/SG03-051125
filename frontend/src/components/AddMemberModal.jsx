import React, { useState } from "react";

const AddMemberModal = ({ onClose, onSubmit, initialData = null }) => {
  const [name, setName] = useState(initialData?.name || "");
  const [role, setRole] = useState(initialData?.job || "");
  const [ type, setType ] = useState(initialData?.type || "");
  const [ phone, setPhone ] = useState(initialData?.phone || "");
  const [ email, setEmail ] = useState(initialData?.email || "");
  const [password, setPassword] = useState("");

  const generatePassword = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let generatedPassword = "";
    for (let i = 0; i < 8; i++) {
      generatedPassword += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(generatedPassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !role || !phone || !email) return;

    const membre = { id: initialData?._id };

    if (!initialData || name !== initialData.name) membre.name = name;
    if (!initialData || role !== initialData.job) membre.job = role;
    if (!initialData || type !== initialData.type) membre.type = type;
    if (!initialData || phone !== initialData.phone) membre.phone = phone;
    if (!initialData || email !== initialData.email) membre.email = email;

    if (password) {
      membre.password = password;
    }

    await onSubmit(membre);
      onClose();
    }



  return (
    <div className="fixed inset-0 bg-navy/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-navy">{initialData ? "Modifier le membre" : "Ajouter un membre"}</h3>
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
            <label className="block text-sm font-medium text-violet-deep mb-2">Poste</label>
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Ex : Responsable Marketing"
              className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-violet-deep mb-2">Téléphone</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Ex : +212612345678"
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
            <label className="block text-sm font-medium text-violet-deep mb-2">Type</label>
            <select
              required
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="">Sélectionner un type</option>
              <option value="Interne">Interne</option>
              <option value="Externe">Externe</option>
            </select>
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
                placeholder="Mot de passe pour le membre"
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

export default AddMemberModal;
