import { useState } from "react";

function StaticService({ icon, name, description, price, category, onEdit, onDelete }) {
  const [showForm, setShowForm] = useState(false);
  const [siteType, setSiteType] = useState("");
  const [weeks, setWeeks] = useState(1);
  const [level, setLevel] = useState("basique");
  const [total, setTotal] = useState(0);

  // Fonction de calcul automatique
  const calculatePrice = (type, duree, niveau) => {
    let base = price;
    let typeFactor = 1;
    let levelFactor = 1;

    // Facteurs par type de site
    switch (type) {
      case "vitrine":
        typeFactor = 1;
        break;
      case "ecommerce":
        typeFactor = 2;
        break;
      case "blog":
        typeFactor = 1.5;
        break;
      default:
        typeFactor = 1;
    }

    // Facteurs par niveau
    switch (niveau) {
      case "basique":
        levelFactor = 1;
        break;
      case "intermediaire":
        levelFactor = 1.5;
        break;
      case "avance":
        levelFactor = 2;
        break;
      default:
        levelFactor = 1;
    }

    return base * duree * typeFactor * levelFactor;
  };

  // Recalcul automatique dès que les valeurs changent
  const handleChange = (field, value) => {
    if (field === "type") setSiteType(value);
    if (field === "weeks") setWeeks(value);
    if (field === "level") setLevel(value);

    const newTotal = calculatePrice(
      field === "type" ? value : siteType,
      field === "weeks" ? value : weeks,
      field === "level" ? value : level
    );
    setTotal(newTotal);
  };

  return (
    <div className="service-card bg-white rounded-lg p-6 shadow-sm border border-primary/10">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">{icon || '📦'}</span>
            <h3 className="font-semibold text-navy">{name}</h3>
          </div>
          <p className="text-sm text-violet-deep mt-1">{description}</p>
        </div>
        <div className="text-right">
          <div className="font-bold text-navy">{price} DH</div>
          <div className="text-xs text-violet-deep">par heure</div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        {category && (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
            {category}
          </span>
        )}
        <div className="flex items-center space-x-2">
          <button className="text-violet-deep hover:text-primary" onClick={onEdit}>
            <i className="ri-edit-line"></i>
          </button>
          <button className="text-red-500 hover:text-red-700" onClick={onDelete}>
            <i className="ri-delete-bin-line"></i>
          </button>
          {/* Bouton pour ouvrir le calculateur */}
          <button
            className="text-green-500 hover:text-green-700"
            onClick={() => setShowForm(true)}
          >
            <i className="ri-calculator-line"></i>
          </button>
        </div>
      </div>

      {/* Modal du calculateur */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-lg font-semibold mb-4">Calculateur de prix</h2>

            <form className="space-y-4">
              {/* Type de site */}
              <div>
                <label className="block text-sm font-medium">Type de site</label>
                <select
                  value={siteType}
                  onChange={(e) => handleChange("type", e.target.value)}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                >
                  <option value="">-- Choisir --</option>
                  <option value="vitrine">Site vitrine</option>
                  <option value="ecommerce">E-commerce</option>
                  <option value="blog">Blog</option>
                </select>
              </div>

              {/* Durée en semaines */}
              <div>
                <label className="block text-sm font-medium">Durée (semaines)</label>
                <input
                  type="number"
                  min="1"
                  value={weeks}
                  onChange={(e) => handleChange("weeks", parseInt(e.target.value))}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                />
              </div>

              {/* Niveau technologique */}
              <div>
                <label className="block text-sm font-medium">Niveau</label>
                <select
                  value={level}
                  onChange={(e) => handleChange("level", e.target.value)}
                  className="w-full mt-1 px-3 py-2 border rounded-lg"
                >
                  <option value="basique">Basique</option>
                  <option value="intermediaire">Intermédiaire</option>
                  <option value="avance">Avancé</option>
                </select>
              </div>

              {/* Affichage du total */}
              <div className="text-lg font-bold text-navy text-center mt-4">
                Prix total : {total} DH
              </div>

              <div className="flex justify-end space-x-2 mt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 bg-gray-300 rounded-lg"
                >
                  Fermer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default StaticService;
