import React, { useState, useEffect, useRef } from "react";
import { authFetch } from "../utils/authFetch";

const EnhancedServiceSelector = ({ onClose, onServicesSelected, client = {}, initialSelected = [], showOnlySelected = false, filteredCategories = [], showCreateQuoteButton = false }) => {

  const [categories, setCategories] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [expandedServices, setExpandedServices] = useState({});
  const [categoryServices, setCategoryServices] = useState({});
  const [loadingServices, setLoadingServices] = useState({});
  
  // Ref to store sub-service containers
  const subServiceRefs = useRef({});
  
  // Function to scroll to sub-services
  const scrollToSubServices = (serviceId) => {
    // Wait for the DOM to update before scrolling
    setTimeout(() => {
      const subServiceContainer = subServiceRefs.current[`${serviceId}-subservices`];
      if (subServiceContainer) {
        // Force a reflow to ensure the element is rendered
        void subServiceContainer.offsetHeight;
        
        // Get the current position of the element
        const rect = subServiceContainer.getBoundingClientRect();
        
        // Only scroll if the element is not visible or not positioned at the top
        if (rect.top < 0 || rect.bottom > window.innerHeight || rect.top > 100) {
          // Scroll to the element and position it at the top of the view
          subServiceContainer.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start', // Position element at the top of the viewport
            inline: 'nearest'
          });
          
          // After scrolling completes, ensure it's positioned with appropriate margin from top
          setTimeout(() => {
            // Get the final position after scroll
            const finalRect = subServiceContainer.getBoundingClientRect();
            // If not positioned appropriately at the top, adjust
            if (finalRect.top > 0 && finalRect.top !== 0) {
              window.scrollTo({
                top: window.pageYOffset + finalRect.top - 100, // Position with 100px margin from top
                behavior: 'smooth'
              });
            }
          }, 300); // Wait for scroll animation to complete
        }
      }
    }, 100); // Slightly longer timeout to ensure rendering
  };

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
    // Initialize categories - filter if filteredCategories is provided
    const allCats = [
      { id: 1, name: "Vidéo & Animation" },
      { id: 2, name: "Développement Web" },
      { id: 4, name: "Impression" },
      { id: 5, name: "Modélisation 3D & Aménagement Intérieur" },
      { id: 6, name: "Design Graphique" },
      { id: 7, name: "Marketing Digital" },
      { id: 8, name: "Packs" },
    ];
    
    // If filteredCategories is provided and not empty, only show those categories
    const cats = (filteredCategories && filteredCategories.length > 0)
      ? allCats.filter(cat =>
          filteredCategories.some(filter =>
            cat.name.toLowerCase().includes(filter.toLowerCase()) ||
            filter.toLowerCase().includes(cat.name.toLowerCase())
          )
        )
      : allCats;

    
    setCategories(cats);
    setLoadingCategories(false);
  }, [filteredCategories]);

  useEffect(() => {
    if (Array.isArray(initialSelected) && initialSelected.length > 0) {
      setSelectedServices(initialSelected.map(s => ({
        id: s.id,
        name: s.name,
        price: s.price || 0,
        category: s.category,
        quantity: 1, // Fixed quantity of 1 for all services
        subServices: Array.isArray(s.subServices) ? s.subServices : [],
        packId: s.packId || null,
        parentService: s.parentService,
        packName: s.packName,
      })));
    }
  }, [initialSelected]);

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

  const toggleService = (serviceId) => {
    setExpandedServices((prev) => ({
      ...prev,
      [serviceId]: !prev[serviceId],
    }));
    
    // Scroll to the service after it's expanded
    setTimeout(() => {
      const serviceElement = document.getElementById(`service-${serviceId}`);
      if (serviceElement) {
        // Get the current position of the element
        const rect = serviceElement.getBoundingClientRect();
        
        // Only scroll if the element is not visible or not positioned at the top
        if (rect.top < 0 || rect.bottom > window.innerHeight || rect.top > 100) {
          // Scroll to the element and position it at the top of the view
          serviceElement.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' // Position element at the top of the viewport
          });
          
          // After scrolling completes, ensure it's positioned with appropriate margin from top
          setTimeout(() => {
            // Get the final position after scroll
            const finalRect = serviceElement.getBoundingClientRect();
            // If not positioned appropriately at the top, adjust
            if (finalRect.top > 0 && finalRect.top !== 0) {
              window.scrollTo({
                top: window.pageYOffset + finalRect.top - 100, // Position with 100px margin from top
                behavior: 'smooth'
              });
            }
          }, 300); // Wait for scroll animation to complete
        }
      }
    }, 100); // Slightly longer timeout to ensure rendering
  };

  // Toggle selection of a main service (without packs)
  const toggleServiceSelection = (categoryName, service) => {
    setSelectedServices((prev) => {
      const exists = prev.find(
        (s) => s.id === service._id && s.category === categoryName && !s.packId
      );

      if (exists) {
        return prev.filter((s) => !(s.id === service._id && s.category === categoryName && !s.packId));
      } else {
        // For packs or services with sub-services, include sub-services information
        const subServicesData = (service.isPack && service.subServices) 
          ? service.subServices.map(sub => {
              if (typeof sub === 'string') return sub;
              return sub.name || sub;
            })
          : (service.details && service.details.length > 0)
          ? service.details.map(detail => {
              if (typeof detail === 'string') return detail;
              return detail.name || detail;
            })
          : (service.items && service.items.length > 0)
          ? service.items.map(item => {
              if (typeof item === 'string') return item;
              return item.name || item;
            })
          : [];

        return [
          ...prev,
          {
            id: service._id,
            name: service.title || service.name,
            price: service.basePrice || service.price || 0,
            category: categoryName,
            quantity: 1, // Fixed quantity of 1 for all services
            subServices: subServicesData,
            packId: null,
            isPack: service.isPack || false,
          },
        ];
      }
    });
    
    // Scroll to sub-services if the service has them and is being selected
    const wasSelected = selectedServices.some(
      (s) => s.id === service._id && s.category === categoryName && !s.packId
    );
    // Only scroll when selecting (not deselecting) and service has sub-services
    if (hasSubServices(service) && !wasSelected) {
      // Use setTimeout to ensure DOM has updated before scrolling
      setTimeout(() => {
        scrollToSubServices(service._id);
      }, 30);
    }
  };

  const toggleSubServiceSelection = (categoryName, service, sub, subIdx) => {
    // For our pack system: treat sub-services as individual selectable items
    if (service.isPack && service.subServices) {
      setSelectedServices((prev) => {
        const subServiceKey = `${service._id}-${subIdx}`;
        const exists = prev.find(
          (s) => s.id === service._id && s.subServiceId === subServiceKey && s.category === categoryName
        );

        if (exists) {
          return prev.filter((s) => !(s.id === service._id && s.subServiceId === subServiceKey && s.category === categoryName));
        } else {
          const subServiceName = typeof sub === 'string' ? sub : (sub.name || `Service ${subIdx + 1}`);
          return [
            ...prev,
            {
              id: service._id,
              name: `${service.name} - ${subServiceName}`,
              price: sub.price || 0,
              category: categoryName,
              quantity: 1, // Fixed quantity of 1 for all services
              subServices: [],
              subServiceId: subServiceKey,
              parentService: service.name,
              subServiceName: subServiceName,
            },
          ];
        }
      });
    } else {
      // Legacy behavior: toggle sub-services within already selected service
      setSelectedServices((prev) => {
        const idx = prev.findIndex(
          (s) => s.id === service._id && s.category === categoryName && !s.packId
        );
        if (idx === -1) return prev;
        const next = [...prev];
        const entry = { ...next[idx] };
        const subName = typeof sub === "object" ? (sub.title || sub.name || sub.code || "") : sub;
        const current = Array.isArray(entry.subServices) ? entry.subServices.slice() : [];
        const exists = current.some((x) => {
          const xName = typeof x === "object" ? (x.title || x.name || x.code || "") : x;
          return xName === subName;
        });
        entry.subServices = exists
          ? current.filter((x) => {
              const xName = typeof x === "object" ? (x.title || x.name || x.code || "") : x;
              return xName !== subName;
            })
          : [...current, sub];
        next[idx] = entry;
        return next;
      });
      
      // Scroll to sub-services when selecting a sub-service
      scrollToSubServices(service._id);
    }
  };
  
  const createQuoteFromSubService = async (service, sub, categoryName) => {
    try {
      const subName = typeof sub === "object" ? (sub.title || sub.name || sub.code || "") : sub;
      const subPrice = typeof sub === "object" ? (parseFloat(sub.price) || 0) : 0;
      const totalHT = subPrice;
      const TVA = 20;
      const totalTTC = parseFloat((totalHT * (1 + TVA / 100)).toFixed(2));
      const body = {
        clientName: client.name || "Client",
        clientId: client._id || undefined,
        clientCIN: client.cin || undefined,
        clientEmail: client.email || undefined,
        clientPhone: client.phone || undefined,
        services: [{ name: service.title || service.name, quantity: 1, price: subPrice, subServices: [{ name: subName, price: subPrice, quantity: 1 }] }],
        totalHT,
        TVA,
        totalTTC,
        remise: 0,
        frais: 0
      };
      const res = await authFetch("http://localhost:5000/api/devis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      if (res && res.ok) {
        const data = await res.json();
        alert(`Devis créé: ${data.idDevis || data._id || ""}`);
      } else {
        alert("Erreur lors de la création du devis");
      }
    } catch (e) {
      alert("Erreur réseau");
    }
  };
  
  // Toggle selection of a pack
  const togglePackSelection = (categoryName, service, pack) => {
    setSelectedServices((prev) => {
      const packKey = `${service._id}-${pack.title}`;
      const exists = prev.find(
        (s) => s.id === service._id && s.packId === packKey && s.category === categoryName
      );

      if (exists) {
        return prev.filter((s) => !(s.id === service._id && s.packId === packKey && s.category === categoryName));
      } else {
        return [
          ...prev,
          {
            id: service._id,
            name: `${service.title || service.name} - ${pack.title}`,
            price: pack.basePrice || pack.price || 0,
            category: categoryName,
            quantity: 1,
            subServices: pack.details || [],
            packId: packKey,
            parentService: service.title || service.name,
            packName: pack.title,
          },
        ];
      }
    });
  };



  const removeService = (index) => {
    setSelectedServices((prev) => prev.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    // Since quantity is always 1, we just sum the prices
    return selectedServices.reduce((sum, s) => sum + s.price, 0);
  };

  const handleContinue = () => {
    if (selectedServices.length === 0) {
      alert("Veuillez sélectionner au moins un service");
      return;
    }
    onServicesSelected(selectedServices, calculateTotal());
  };

  // Check if service has packs (legacy) or is a pack itself
  const hasPacks = (service) => {
    return (service.packs && Array.isArray(service.packs) && service.packs.length > 0) ||
           (service.isPack && service.subServices && service.subServices.length > 0);
  };

  // Check if service has sub-services (details, items, or subServices)
  const hasSubServices = (service) => {
    return (service.details && Array.isArray(service.details) && service.details.length > 0) ||
           (service.items && Array.isArray(service.items) && service.items.length > 0) ||
           (service.subServices && Array.isArray(service.subServices) && service.subServices.length > 0);
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl shadow-xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 flex-shrink-0">
          <div>
            <h2 className="text-2xl font-bold text-navy">Sélectionner les Services</h2>
            <p className="text-sm text-gray-600 mt-1">Vous pouvez sélectionner des services ou des packs spécifiques</p>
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
                {showOnlySelected && initialSelected.length > 0 ? (
                  // Show only selected services
                  <div className="space-y-3">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <h3 className="font-semibold text-green-800 mb-3 flex items-center">
                        <i className="ri-check-circle-line mr-2"></i>
                        Services sélectionnés ({selectedServices.length})
                      </h3>
                      <div className="space-y-2">
                        {selectedServices.map((service, index) => (
                          <div key={service.id || index} className="flex items-center justify-between bg-white p-3 rounded border border-green-200">
                            <div className="flex items-center space-x-3">
                              <i className="ri-check-line text-green-600"></i>
                              <div>
                                <p className="font-medium text-navy">{service.name}</p>
                                <p className="text-sm text-gray-600">
                                  Quantité: 1 × {parseFloat(service.price || 0).toFixed(2)} DH
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-primary">
                                {parseFloat(service.price || 0).toFixed(2)} DH
                              </p>
                              <button
                                onClick={() => {
                                  setSelectedServices(prev => prev.filter((_, i) => i !== index));
                                }}
                                className="text-red-500 hover:text-red-700 text-sm mt-1"
                              >
                                Retirer
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  // Show full categories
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
                        <div className="border-t border-gray-200 bg-gray-50 p-4 space-y-4">
                          {loadingServices[category.name] ? (
                            <div className="text-center py-4 text-gray-500 text-sm">Chargement...</div>
                          ) : categoryServices[category.name]?.length > 0 ? (
                            categoryServices[category.name].map((service) => (
                              <div
                                key={service._id}
                                id={`service-${service._id}`}
                                className="bg-white rounded-lg border border-gray-100 overflow-hidden"
                              >
                                {/* Service Header */}
                                <div className="p-4">
                                  {hasPacks(service) && !service.isPack ? (
                                    // Legacy service with packs - show as expandable
                                    <button
                                      onClick={() => toggleService(service._id)}
                                      className="w-full text-left flex justify-between items-start hover:bg-primary/5 p-2 rounded transition -m-2"
                                    >
                                      <div className="flex-1">
                                        <p className="font-semibold text-navy text-lg">
                                          {service.title || service.name}
                                        </p>
                                        <p className="text-sm text-gray-600 mt-1">
                                          {service.packs.length} pack{service.packs.length > 1 ? 's' : ''}
                                        </p>
                                      </div>
                                      <span className="text-primary font-bold ml-4">
                                        {expandedServices[service._id] ? "▲" : "▼"}
                                      </span>
                                    </button>
                                  ) : service.isPack ? (
                                    // Our pack system - show pack as selectable with sub-services displayed
                                    <div>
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
                                          <p className="font-semibold text-navy text-lg">
                                            {service.name} 📦
                                          </p>
                                          <p className="text-sm text-gray-600 mt-1">
                                            {service.description || 'Pack personnalisé'}
                                          </p>
                                          <p className="text-sm font-semibold text-primary mt-2">
                                            {(service.basePrice || service.price || 0).toFixed(2)} DH
                                          </p>
                                          {selectedServices.some(
                                            (s) => s.id === service._id && s.category === category.name
                                          ) && service.subServices && service.subServices.length > 0 && (
                                            <div className="mt-3 rounded-lg border border-violet-deep bg-gray-50 p-3">
                                              <p className="text-xs font-semibold text-gray-700 mb-2">Services inclus:</p>
                                              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                {service.subServices.map((subService, idx) => (
                                                  <li key={idx} className="flex items-center justify-between px-2 py-1.5 rounded-md bg-white border border-violet-deep">
                                                    <span className="text-xs text-gray-700">{typeof subService === 'string' ? subService : (subService.name || `Service ${idx + 1}`)}</span>
                                                    {showCreateQuoteButton && (
                                                      <button
                                                        type="button"
                                                        onClick={() => createQuoteFromSubService(service, subService, category.name)}
                                                        className="text-[11px] px-2 py-1 rounded border border-violet-deep text-violet-deep hover:bg-violet-deep hover:text-white transition"
                                                      >
                                                        Créer Devis
                                                      </button>
                                                    )}
                                                  </li>
                                                ))}
                                              </ul>
                                            </div>
                                          )}
                                        </div>
                                      </label>
                                    </div>
                                  ) : (
                                    // Service without packs - show as selectable
                                    <label className="flex items-start space-x-3 cursor-pointer">
                                      <input
                                        type="checkbox"
                                        checked={selectedServices.some(
                                          (s) => s.id === service._id && s.category === category.name && !s.packId
                                        )}
                                        onChange={() => toggleServiceSelection(category.name, service)}
                                        className="mt-1 w-4 h-4 rounded border-primary accent-primary"
                                      />
                                      <div className="flex-1">
                                        <p className="font-semibold text-navy">
                                          {service.title || service.name}
                                        </p>
                                        {selectedServices.some(
                                          (s) => s.id === service._id && s.category === category.name && !s.packId
                                        ) && hasSubServices(service) && (
                                          <div 
                                            ref={el => subServiceRefs.current[`${service._id}-subservices`] = el}
                                            className="mt-3 rounded-lg border border-violet-deep bg-gray-50 p-3"
                                          >
                                            <p className="text-[11px] font-semibold text-gray-700 mb-2">Sous-services</p>
                                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                              {(service.details || service.items || service.subServices || []).map((detail, i) => {
                                                const dName = typeof detail === "object" ? (detail.title || detail.name || detail.code || "") : detail;
                                                const entry = selectedServices.find(
                                                  (s) => s.id === service._id && s.category === category.name && !s.packId
                                                );
                                                const checked = Array.isArray(entry?.subServices)
                                                  ? entry.subServices.some((x) => {
                                                      const xName = typeof x === "object" ? (x.title || x.name || x.code || "") : x;
                                                      return xName === dName;
                                                    })
                                                  : false;
                                                return (
                                                  <li key={i} className="flex items-center justify-between">
                                                    <label className="group flex items-center gap-2 px-2 py-1.5 rounded-md bg-white border border-violet-deep hover:border-violet-deep hover:bg-primary/5 transition">
                                                      <input
                                                        type="checkbox"
                                                        checked={checked}
                                                        onChange={() => toggleSubServiceSelection(category.name, service, detail)}
                                                        className="w-3.5 h-3.5 rounded border-primary accent-primary"
                                                      />
                                                      <span className="text-xs text-gray-700 group-hover:text-navy">{dName}</span>
                                                    </label>
                                                    {showCreateQuoteButton && (
                                                      <button
                                                        type="button"
                                                        onClick={() => createQuoteFromSubService(service, detail, category.name)}
                                                        className="text-[11px] px-2 py-1 rounded border border-violet-deep text-violet-deep hover:bg-violet-deep hover:text-white transition"
                                                      >
                                                        Créer Devis
                                                      </button>
                                                    )}
                                                  </li>
                                                );
                                              })}
                                            </ul>
                                          </div>
                                        )}
                                        <p className="text-sm font-semibold text-primary mt-2">
                                          {(service.basePrice || service.price || 0).toFixed(2)} DH
                                        </p>
                                      </div>
                                    </label>
                                  )}
                                </div>

                                {/* Packs List - Only for legacy packs, not for isPack */}
                                {hasPacks(service) && !service.isPack && (
                                  expandedServices[service._id] ||
                                  selectedServices.some(
                                    (s) => s.id === service._id && s.category === category.name && !s.packId
                                  )
                                ) && (
                                  <div className="border-t border-gray-200 bg-gray-100 p-4 space-y-3">
                                    {service.isPack && service.subServices ? (
                                      // Our pack system: show sub-services within the pack
                                      service.subServices.map((subService, subIdx) => (
                                        <div key={subIdx} className="flex items-center justify-between p-3 bg-white rounded border border-violet-deep hover:border-violet-deep transition">
                                          <label className="flex items-start space-x-3 cursor-pointer">
                                            <input
                                              type="checkbox"
                                              checked={selectedServices.some(
                                                (s) =>
                                                  s.id === service._id &&
                                                  s.subServiceId === `${service._id}-${subIdx}` &&
                                                  s.category === category.name
                                              )}
                                              onChange={() => toggleSubServiceSelection(category.name, service, subService, subIdx)}
                                              className="mt-1 w-4 h-4 rounded border-primary accent-primary"
                                            />
                                            <div className="flex-1">
                                              <p className="font-medium text-navy">
                                                {typeof subService === 'string' ? subService : (subService.name || `Service ${subIdx + 1}`)}
                                              </p>
                                              <p className="text-sm text-violet-deep">
                                                Quantité: 1 • Prix: {subService.price || 0} DH
                                              </p>
                                            </div>
                                          </label>
                                          {showCreateQuoteButton && (
                                            <button
                                              type="button"
                                              onClick={() => createQuoteFromSubService(service, subService, category.name)}
                                              className="text-[11px] px-2 py-1 rounded border border-violet-deep text-violet-deep hover:bg-violet-deep hover:text-white transition ml-3"
                                            >
                                              Créer Devis
                                            </button>
                                          )}
                                        </div>
                                      ))
                                    ) : service.packs ? (
                                      // Legacy pack system
                                      service.packs.map((pack, packIdx) => (
                                        <label
                                          key={packIdx}
                                          className="flex items-start space-x-3 cursor-pointer p-3 bg-white rounded border border-gray-200 hover:border-primary/30 transition"
                                        >
                                          <input
                                            type="checkbox"
                                            checked={selectedServices.some(
                                              (s) =>
                                                s.id === service._id &&
                                                s.packId === `${service._id}-${pack.title}` &&
                                                s.category === category.name
                                            )}
                                            onChange={() => togglePackSelection(category.name, service, pack)}
                                            className="mt-1 w-4 h-4 rounded border-primary accent-primary"
                                          />
                                          <div className="flex-1">
                                            <p className="font-medium text-navy">
                                              {pack.title}
                                            </p>
                                            {pack.details && pack.details.length > 0 && (
                                              <ul className="text-xs text-gray-600 mt-1 ml-2">
                                                {pack.details.slice(0, 2).map((detail, i) => (
                                                  <li key={i} className="list-disc ml-2">
                                                    {detail}
                                                  </li>
                                                ))}
                                                {pack.details.length > 2 && (
                                                  <li className="ml-2">...</li>
                                                )}
                                              </ul>
                                            )}
                                            <p className="text-sm font-semibold text-primary mt-2">
                                              {(pack.basePrice || pack.price || 0).toFixed(2)} DH
                                            </p>
                                          </div>
                                        </label>
                                      ))
                                    ) : null}
                                  </div>
                                )}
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
                )}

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
                              {((service.subServices && service.subServices.length > 0) || (service.details && service.details.length > 0) || (service.items && service.items.length > 0)) && (
                                <div className="text-xs text-gray-700 mt-2 ml-2">
                                  <p className="font-semibold">Inclus:</p>
                                  <ul className="list-disc ml-4">
                                    {(service.subServices || service.details || service.items || []).map((sub, idx) => (
                                      <li key={idx}>{typeof sub === 'string' ? sub : (sub.name || sub.title || sub)}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => removeService(index)}
                              className="text-red-500 hover:text-red-700 ml-4"
                            >
                              ✕
                            </button>
                          </div>
                          <div className="flex items-center justify-between mt-3 gap-4">
                            <div className="text-right">
                              <p className="text-sm text-gray-700">
                                {service.price.toFixed(2)} DH
                              </p>
                              <p className="text-xs text-gray-600">
                                ({service.price.toFixed(2)} DH × 1)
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

export default EnhancedServiceSelector;
