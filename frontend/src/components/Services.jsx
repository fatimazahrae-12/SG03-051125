import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authFetch } from "../utils/authFetch";


function services({
  searchValue,
  onSearchChange,
  serviceFilter,
  setServiceFilter,
  isSelectable = false,
  onPrepareDevis, // optional callback to save selected services to panier
  catalogues = [], // array of { id, name, services } from backend
}) {
  const navigate = useNavigate();
  const [showCalculator, setShowCalculator] = useState(false);

  // Icon mapping for each category
  const iconMap = {
    "Vidéo & Animation": "🎬",
    "Développement Web": "💻",
    "Impression": "🖨️",
    "Modélisation 3D": "🏠",
    "Design Graphique": "🎨",
    "Marketing Digital": "📢",
    "Packs": "📦",
  };

  // If catalogues are provided (from AddCommandeFSPage), use them as categories
  // Otherwise, use hardcoded categories (for other pages)
  const categories = catalogues.length > 0 
    ? catalogues.map(cat => ({ 
        id: cat.id, 
        name: cat.name, 
        icon: iconMap[cat.name] || '📦', 
        path: '#' 
      }))
      : [
        { id: 1, name: "Vidéo & Animation", icon: "🎬", path: "/catalogue/video-animation" },
        { id: 2, name: "Développement Web", icon: "💻", path: "/catalogue/DevWeb" },
        { id: 4, name: "Impression", icon: "🖨️", path: "/catalogue/impression" },
        { id: 5, name: "Modélisation 3D & Aménagement Intérieur", icon: "🏠", path: "/catalogue/Design3D" },
        { id: 6, name: "Design Graphique", icon: "🎨", path: "/catalogue/DesignGraphique" },
        { id: 7, name: "Marketing Digital", icon: "📢", path: "/catalogue/MarketingDigital" },
      ];

  // normalize filter to array for easier handling
  const activeFilters = Array.isArray(serviceFilter)
    ? serviceFilter
    : serviceFilter && serviceFilter !== "all"
    ? [serviceFilter]
    : [];

  const toggleCategory = (categoryName) => {
    if (!setServiceFilter) return;
    console.log('Toggling category:', categoryName);
    setServiceFilter((prev) => {
      const current = Array.isArray(prev) ? prev : prev && prev !== 'all' ? [prev] : [];
      const newFilters = current.includes(categoryName) 
        ? current.filter((c) => c !== categoryName)
        : [...current, categoryName];
      console.log('New filters:', newFilters);
      return newFilters;
    });
  };


  return (
    <div>
      <div className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-black text-center sm:text-left">
            Catalogue des Services
          </h1>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            {/* Bouton Continue */}
            <button
              onClick={() => {
                if (typeof onPrepareDevis === 'function') onPrepareDevis();
                else setShowCalculator(true);
              }}
              className="bg-primary hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold flex justify-center items-center space-x-2 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 w-full sm:w-auto"
            >
              <span>Continuer</span>
            </button>
          </div>
        </div>

        {/* Catalogue Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className={`group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl p-8 flex flex-col items-center transition-all duration-300 transform hover:-translate-y-2 ${
                isSelectable ? 'cursor-default' : 'cursor-pointer'
              } ${activeFilters.includes(cat.name) ? 'ring-2 ring-primary ring-opacity-50 bg-gradient-to-br from-primary/5 to-primary/10' : 'hover:bg-gradient-to-br hover:from-gray-50 hover:to-white'}`}
              onClick={() => {
                if (!isSelectable) navigate(cat.path);
              }}
            >
              {/* Selection indicator */}
              {isSelectable && activeFilters.includes(cat.name) && (
                <div className="absolute -top-3 -right-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg">
                  <i className="ri-check-line text-white text-sm"></i>
                </div>
              )}

              {/* Icon with enhanced styling */}
              <div className="relative mb-4">
                <div className={`text-6xl mb-2 transform transition-transform duration-300 ${!isSelectable ? 'group-hover:scale-110' : ''}`}>
                  {cat.icon}
                </div>
                {isSelectable && (
                  <input
                    type="checkbox"
                    aria-label={`Sélectionner ${cat.name}`}
                    checked={activeFilters.includes(cat.name)}
                    onChange={(e) => {
                      e.stopPropagation();
                      toggleCategory(cat.name);
                    }}
                    className="absolute -top-2 -left-2 w-5 h-5 text-primary border-2 border-primary/30 rounded focus:ring-primary/20 focus:ring-2 cursor-pointer"
                  />
                )}
              </div>

              {/* Title with enhanced typography */}
              <span className={`font-bold text-xl text-center text-navy transition-colors duration-300 ${!isSelectable ? 'group-hover:text-primary' : ''}`}>
                {cat.name}
              </span>

              {/* Subtle hover effect overlay */}
              {!isSelectable && (
                <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Modal Créer un devis */}
      {showCalculator && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl p-6 max-w-3xl w-full mx-auto">
            <h2 className="text-xl font-bold mb-4">Créer un devis</h2>
            <p>Vous pouvez préparer un devis ici ou utiliser le bouton principal pour l'enregistrer au panier.</p>
            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => setShowCalculator(false)}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
              >
                Fermer
              </button>
              <button
                onClick={() => {
                  if (typeof onPrepareDevis === 'function') onPrepareDevis();
                  setShowCalculator(false);
                }}
                className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
              >
                Enregistrer au panier
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default services;
