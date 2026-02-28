import React, { useState, useEffect } from "react";
import { authFetch } from "../utils/authFetch";

const MultiServiceSelector = ({ onClose, onServicesSelected, client = {} }) => {
  const [categories, setCategories] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [categoryServices, setCategoryServices] = useState({});
  const [loadingServices, setLoadingServices] = useState({});

  // Define category to API endpoint mapping
  const categoryMap = {
    "Vidéo & Animation": "http://localhost:5000/api/video-animations",
    "Développement Web": "http://localhost:5000/api/catalogues",
    "Impression": "http://localhost:5000/api/impression",
    "Modélisation 3D & Aménagement Intérieur": "http://localhost:5000/api/design3d",
    "Design Graphique": "http://localhost:5000/api/designgraphique",
    "Marketing Digital": "http://localhost:5000/api/marketingdigital",
    "Packs": "http://localhost:5000/api/packs",
  };

  const categoryIcons = {
    "Vidéo & Animation": "🎬",
    "Développement Web": "💻",
    "Impression": "🖨️",
    "Modélisation 3D & Aménagement Intérieur": "🏠",
    "Design Graphique": "🎨",
    "Marketing Digital": "📢",
    "Packs": "📦",
  };

  useEffect(() => {
    // Initialize categories
    const cats = [
      { id: 1, name: "Vidéo & Animation" },
      { id: 2, name: "Développement Web" },
      { id: 4, name: "Impression" },
      { id: 5, name: "Modélisation 3D & Aménagement Intérieur" },
      { id: 6, name: "Design Graphique" },
      { id: 7, name: "Marketing Digital" },
      { id: 8, name: "Packs" },
    ];
    setCategories(cats);
    setLoadingCategories(false);
  }, []);

  const loadCategoryServices = async (categoryName) => {
    if (categoryServices[categoryName]) {
      return; // Already loaded
    }

    setLoadingServices((prev) => ({ ...prev, [categoryName]: true }));
    try {
      const endpoint = categoryMap[categoryName];
      if (!endpoint) {
        console.warn(`No endpoint mapping for category: ${categoryName}`);
        return;
      }

      const res = await authFetch(endpoint, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });

      if (res && res.ok) {
        const data = await res.json();
        setCategoryServices((prev) => ({
          ...prev,
          [categoryName]: data || [],
        }));
      }
    } catch (error) {
      console.error(`Error loading services for ${categoryName}:`, error);
    } finally {
      setLoadingServices((prev) => ({ ...prev, [categoryName]: false }));
    }
  };

  const toggleCategory = (categoryName) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryName]: !prev[categoryName],
    }));

    if (!expandedCategories[categoryName]) {
      loadCategoryServices(categoryName);
    }
  };

  const toggleServiceSelection = (categoryName, service) => {
    setSelectedServices((prev) => {
      const exists = prev.find(
        (s) => s.id === service._id && s.category === categoryName
      );

      if (exists) {
        return prev.filter((s) => !(s.id === service._id && s.category === categoryName));
      } else {
        // For packs, include sub-services information
        const subServicesData = service.isPack && service.subServices 
          ? service.subServices.map(sub => {
              if (typeof sub === 'string') return sub;
              return sub.name || sub;
            })
          : [];

        return [
          ...prev,
          {
            id: service._id,
            name: service.title || service.name,
            price: service.basePrice || service.price || 0,
            category: categoryName,
            quantity: 1,
            subServices: subServicesData,
            isPack: service.isPack || false,
          },
        ];
      }
    });
  };

  const updateServiceQuantity = (index, quantity) => {
    const newServices = [...selectedServices];
    newServices[index].quantity = Math.max(1, parseInt(quantity) || 1);
    setSelectedServices(newServices);
  };

  const removeService = (index) => {
    setSelectedServices((prev) => prev.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    return selectedServices.reduce((sum, s) => sum + s.price * s.quantity, 0);
  };

  const handleContinue = () => {
    if (selectedServices.length === 0) {
      alert("Veuillez sélectionner au moins un service");
      return;
    }
    onServicesSelected(selectedServices, calculateTotal());
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl shadow-xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 flex-shrink-0">
          <div>
            <h2 className="text-2xl font-bold text-navy">Sélectionner les Services</h2>
            <p className="text-sm text-gray-600 mt-1">Client: {client.name}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-4">
            {loadingCategories ? (
              <div className="text-center py-8 text-gray-500">Chargement des catégories...</div>
            ) : (
              <>
                {/* Categories */}
                <div className="space-y-3">
                  {categories.map((category) => (
                    <div key={category.id} className="border border-gray-200 rounded-lg overflow-hidden">
                      <button
                        onClick={() => toggleCategory(category.name)}
                        className="w-full p-4 flex justify-between items-center hover:bg-primary/5 transition"
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{categoryIcons[category.name]}</span>
                          <span className="font-semibold text-navy">{category.name}</span>
                        </div>
                        <span className="text-primary font-bold">
                          {expandedCategories[category.name] ? "▲" : "▼"}
                        </span>
                      </button>

                      {expandedCategories[category.name] && (
                        <div className="border-t border-gray-200 bg-gray-50 p-4 space-y-3">
                          {loadingServices[category.name] ? (
                            <div className="text-center py-4 text-gray-500 text-sm">Chargement...</div>
                          ) : categoryServices[category.name]?.length > 0 ? (
                            categoryServices[category.name].map((service) => (
                              <div
                                key={service._id}
                                className="flex items-start justify-between p-3 bg-white rounded border border-gray-100 hover:border-primary/30 transition"
                              >
                                <div className="flex-1">
                                  <label className="flex items-start space-x-3 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={selectedServices.some(
                                        (s) => s.id === service._id && s.category === category.name
                                      )}
                                      onChange={() => toggleServiceSelection(category.name, service)}
                                      className="mt-1 w-4 h-4 rounded border-primary accent-primary"
                                    />
                                    <div className="flex-1">
                                      <p className="font-medium text-navy">
                                        {service.title || service.name} {service.isPack ? '📦' : ''}
                                      </p>
                                      {service.isPack && service.description && (
                                        <p className="text-xs text-gray-600 mt-1">{service.description}</p>
                                      )}
                                      {service.isPack && service.subServices && service.subServices.length > 0 && (
                                        <div className="mt-2 p-2 bg-gray-100 rounded">
                                          <p className="text-xs font-semibold text-gray-700 mb-1">Services inclus:</p>
                                          <ul className="text-xs text-gray-600 space-y-0.5">
                                            {service.subServices.slice(0, 3).map((sub, i) => (
                                              <li key={i}>• {typeof sub === 'string' ? sub : (sub.name || `Service ${i + 1}`)}</li>
                                            ))}
                                            {service.subServices.length > 3 && (
                                              <li className="text-gray-500">... et {service.subServices.length - 3} autre(s)</li>
                                            )}
                                          </ul>
                                        </div>
                                      )}
                                      {!service.isPack && service.details && service.details.length > 0 && (
                                        <ul className="text-xs text-gray-600 mt-1 ml-2">
                                          {service.details.slice(0, 2).map((detail, i) => (
                                            <li key={i} className="list-disc ml-2">
                                              {detail}
                                            </li>
                                          ))}
                                          {service.details.length > 2 && (
                                            <li className="ml-2">...</li>
                                          )}
                                        </ul>
                                      )}
                                      <p className="text-sm font-semibold text-primary mt-2">
                                        {(service.basePrice || service.price || 0).toFixed(2)} DH
                                      </p>
                                    </div>
                                  </label>
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-4 text-gray-500 text-sm">
                              Aucun service disponible
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Selected Services Summary */}
                {selectedServices.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <h3 className="font-semibold text-navy mb-4">Services sélectionnés ({selectedServices.length})</h3>
                    <div className="space-y-3">
                      {selectedServices.map((service, index) => (
                        <div key={index} className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <p className="font-medium text-navy">{service.name}</p>
                              <p className="text-xs text-gray-600">{service.category}</p>
                            </div>
                            <button
                              onClick={() => removeService(index)}
                              className="text-red-500 hover:text-red-700 ml-4"
                            >
                              <i className="ri-delete-bin-line"></i>
                            </button>
                          </div>
                          <div className="flex items-center justify-between mt-3 gap-4">
                            <div className="flex items-center space-x-2">
                              <label className="text-sm text-gray-700">Quantité:</label>
                              <input
                                type="number"
                                min="1"
                                value={service.quantity}
                                onChange={(e) => updateServiceQuantity(index, e.target.value)}
                                className="w-16 px-2 py-1 border border-primary/20 rounded text-center focus:outline-none focus:ring-2 focus:ring-primary/20"
                              />
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-700">
                                {(service.price * service.quantity).toFixed(2)} DH
                              </p>
                              <p className="text-xs text-gray-600">
                                ({service.price.toFixed(2)} DH × {service.quantity})
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Total */}
                    <div className="mt-4 p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg border border-primary/20">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-navy">Total HT:</span>
                        <span className="text-2xl font-bold text-primary">
                          {calculateTotal().toFixed(2)} DH
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-primary/20 text-navy rounded-lg hover:bg-primary/5 transition"
          >
            Annuler
          </button>
          <button
            onClick={handleContinue}
            disabled={selectedServices.length === 0}
            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-secondary transition disabled:opacity-50"
          >
            Continuer ({selectedServices.length})
          </button>
        </div>
      </div>
    </div>
  );
};

export default MultiServiceSelector;
