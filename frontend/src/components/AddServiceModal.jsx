import React, { useState } from "react";

const AddServiceModal = ({ onClose, onSubmit, initialData = null }) => {
  const [name, setName] = useState(initialData?.name || "");
  const [category, setCategory] = useState(initialData?.category || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [price, setPrice] = useState(initialData?.price || "");
  const [icon, setIcon] = useState(initialData?.icon || "");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !price) return;

    const service = {
      id: initialData?._id,
      name,
      description: description,
      icon: icon || undefined,
      category: category || undefined,
      price: Number(parseFloat(price).toFixed(2)),
    };

    await onSubmit(service);
      onClose();
    }



  return (
    <div className="fixed inset-0 bg-navy/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md p-6 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-navy">{initialData ? "Modifier le service" : "Ajouter un service"}</h3>
          <button onClick={onClose} className="text-violet-deep hover:text-primary">
            <i className="ri-close-line ri-lg"></i>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-violet-deep mb-2">Nom du Service</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex : Design 3D"
              className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-violet-deep mb-2">Icône (optionnel)</label>
            <input
              type="text"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              placeholder="Ex : 🎬"
              className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-violet-deep mb-2">Description du Service</label>
            <input
              type="text"
              //required
              //maxLength={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex : Modélisation et rendu 3D professionnel"
              className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-violet-deep mb-2">Prix du Service</label>
            <input
              type="number"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Ex : 50"
              className="w-full border border-primary/20 rounded-lg p-2 text-navy focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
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

export default AddServiceModal;
