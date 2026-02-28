import { useCommande } from "../context/CommandeContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import SecondHeader from "../components/SecondHeader";
import CommandeSelectClient from "../components/CommadeSelectClient";
import Services from "../components/Services";
import SelectedService from "../components/SelectedService";
import AddCommandeFooter from "../components/AddCommandeFooter";
import AddClientModal from "../components/AddClientModal";
import CancelCommandeModal from "../components/CancelCommandeModal";
import DevisPreview from "../components/DevisPreview";
import { useState, useEffect } from "react";
import EnhancedServiceSelector from "../components/EnhancedServiceSelector";
import { authFetch } from "../utils";
import { useAuth } from "../context/AuthContext";

function AddCommandeFSPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode');
  const { logout } = useAuth();
  const { selectedClient, setSelectedClient, selectedQuote, setSelectedQuote, selectedServices, setSelectedServices, quantities, setQuantities, priceHT, customPrices, setCustomPrices, generatePDF, setGeneratePDF, calculs } = useCommande();

  // State for clients and services
  const [clients, setClients] = useState([]);
  const [catalogues, setCatalogues] = useState([]); // array of { id, name, services }
  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);

  // State for quote selection
  const [availableQuotes, setAvailableQuotes] = useState([]);
  const [clientChanged, setClientChanged] = useState(false); // Track when client changes
  const [selectedSubServices, setSelectedSubServices] = useState({}); // Store selected sub-services by service ID
  const [showServicesCatalog, setShowServicesCatalog] = useState(mode === 'services'); // Show catalog by default in services mode, hidden in quote mode
  const [isValidatingQuote, setIsValidatingQuote] = useState(false); // Loading state for quote validation

  // State for catalogue filters and modal
  const [serviceFilter, setServiceFilter] = useState([]); // array of category names
  const [openCategoryModal, setOpenCategoryModal] = useState(false);
  const [categoryModalServices, setCategoryModalServices] = useState([]);
  const [openEnhancedSelector, setOpenEnhancedSelector] = useState(false);

  // State for UI modals
  const [openCancelModal, setOpenCancelModal] = useState(false);
  const [openPreview, setOpenPreview] = useState(false);
  
  // State for service selection method
  const [showServiceMethodModal, setShowServiceMethodModal] = useState(false);
  const [serviceMode, setServiceMode] = useState(null);
  const [manualServices, setManualServices] = useState([{ name: '', quantity: 1, price: 0 }]);

  useEffect(() => {
    const clientIdParam = searchParams.get('clientId');
    if (clientIdParam && clients.length > 0) {
      const c = clients.find((cl) => cl._id === clientIdParam || cl.id === clientIdParam);
      if (c && (!selectedClient || selectedClient._id !== c._id)) {
        setSelectedClient(c);
      }
    }
  }, [clients]);

  useEffect(() => {
    const quoteIdParam = searchParams.get('quoteId');
    if (mode === 'services') return; // when creating commande directly, do not auto-load quote
    if (quoteIdParam && selectedClient && catalogues.length > 0 && !selectedQuote) {
      authFetch(`http://localhost:5000/api/devis/${quoteIdParam}`, {}, logout)
        .then((res) => {
          if (!res) return null;
          return res.json();
        })
        .then((quote) => {
          if (quote) {
            handleQuoteSelect(quote);
          }
        })
        .catch(() => {});
    }
  }, [selectedClient, catalogues, selectedQuote]);

  // Fetch clients
  useEffect(() => {
    authFetch('http://localhost:5000/api/clients', {}, logout)
      .then(res => {
        if (!res) return;
        return res.json();
      })
      .then(data => setClients(data || []))
      .catch(err => console.error('Erreur de chargement des clients:', err));
  }, [logout]);

  // Reset state when client changes
  useEffect(() => {
    if (selectedClient) {
      console.log('👤 Client changed to:', selectedClient.name);
      setSelectedQuote(null);
      setClientChanged(true);
    }
  }, [selectedClient]);

  // Fetch available quotes for selected client
  useEffect(() => {
    if (mode === 'services') {
      // Do not fetch or show quotes when creating commande directly from services
      setAvailableQuotes([]);
      return;
    }

    if (selectedClient) {
      console.log('📡 Fetching quotes for client:', selectedClient.name);
      authFetch('http://localhost:5000/api/devis', {}, logout)
        .then(res => {
          if (!res) return [];
          return res.json();
        })
        .then(data => {
          // Filter quotes for the selected client that are in draft status
          const clientQuotes = (data || []).filter(quote =>
            quote.clientId === selectedClient._id &&
            quote.status === 'draft'
          );
          console.log('✅ Available quotes for client:', clientQuotes.length);
          setAvailableQuotes(clientQuotes);
        })
        .catch(err => {
          console.error('❌ Error fetching quotes:', err);
          setAvailableQuotes([]);
        });
    } else {
      setAvailableQuotes([]);
    }
  }, [selectedClient, logout]);

  // Auto-select the most recent quote when quotes are loaded after client change
  useEffect(() => {
    if (availableQuotes.length > 0 && !selectedQuote && clientChanged) {
      // Sort by creation date (most recent first) and select the first one
      const mostRecentQuote = availableQuotes.sort((a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
      )[0];

      console.log('🎯 Auto-selecting most recent quote:', mostRecentQuote.idDevis);
      console.log('📋 Quote services:', mostRecentQuote.services);
      handleQuoteSelect(mostRecentQuote, false); // false = allow editing
      setClientChanged(false); // Reset the flag
    }
  }, [availableQuotes, selectedQuote, clientChanged]);

  // Fetch catalogues (all services by category)
  useEffect(() => {
    console.log('📡 Starting to fetch catalogues...');
    authFetch('http://localhost:5000/api/touscatalogues', {}, logout)
      .then(res => {
        console.log('📡 Response received:', res);
        if (!res) {
          console.error('❌ No response from server');
          return;
        }
        return res.json();
      })
      .then(data => {
        console.log('========== RAW API DATA ==========');
        console.log('✅ Raw catalogues data:', data);
        
        if (!Array.isArray(data)) {
          console.error('❌ Data is not an array:', typeof data);
          return setCatalogues([]);
        }
        
        console.log('✅ Data is an array with', data.length, 'categories');
        
        // Backend now returns flattened services, just normalize IDs
        const normalized = data.map((cat, idx) => {
          console.log(`\n--- Category ${idx}: ${cat.name} ---`);
          console.log(`  Services count: ${cat.services ? cat.services.length : 0}`);
          
          return {
            id: cat.id,
            name: cat.name,
            services: (cat.services || []).map(s => ({
              ...s,
              id: s._id || s.id,
              category: cat.name,
            })),
          };
        });
        
        console.log('\n✅ Normalized catalogues:', normalized);
        const totalServices = normalized.reduce((sum, cat) => sum + cat.services.length, 0);
        console.log(`✅ Total services across all categories: ${totalServices}`);
        console.log('✅ Category names available:', normalized.map(c => c.name));
        console.log('========== END API DATA ==========\n');
        setCatalogues(normalized);
      })
      .catch(err => {
        console.error('❌ Error fetching catalogues:', err);
      });
  }, [logout]);

  // Compute a fallback selection from quantities for legacy modal flows
  const allServices = catalogues.flatMap(cat => cat.services);
  const selectedServicesFromQuantities = allServices
    .filter((s) => quantities[s.id] > 0)
    .map((s) => ({
      ...s,
      quantity: quantities[s.id],
      price: customPrices[s.id] ?? s.basePrice ?? s.price,
    }));


  // Handle custom price change for a service
  const handleCustomPriceChange = (id, newPrice) => {
    setCustomPrices((prev) => ({
      ...prev,
      [id]: newPrice === null ? undefined : newPrice,
    }));
  };

  // Add a new client
  const ajouterClient = async (client) => {
    try {
      const res = await authFetch("http://localhost:5000/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(client),
      }, logout);
      if (!res) return;
      const newClient = await res.json();
      if (!res.ok) {
        alert(newClient.message || "Erreur lors de la création du client");
        return;
      }
      setClients((prev) => [...prev, newClient]);
      setSelectedClient(newClient);
    } catch (error) {
      alert("Erreur : " + error.message);
    }
  };

  // Manual service helpers
  const addManualRow = () => {
    setManualServices((prev) => [...prev, { name: '', quantity: 1, price: 0 }]);
  };

  const removeManualRow = (index) => {
    setManualServices((prev) => prev.filter((_, i) => i !== index));
  };

  const updateManualRow = (index, field, value) => {
    setManualServices((prev) => {
      const next = [...prev];
      const v = field === 'price' || field === 'quantity' ? parseFloat(value) || 0 : value;
      next[index] = { ...next[index], [field]: v };
      return next;
    });
  };

  const manualTotalHT = manualServices.reduce((sum, s) => sum + (s.quantity || 0) * (s.price || 0), 0);

  const continueWithManual = () => {
    // Convert manual services to the format expected by the system
    const newServices = manualServices
      .filter(s => s && s.name && (s.quantity || 0) > 0)
      .map(s => ({ 
        id: `manual-${Date.now()}-${Math.random()}`, // Generate unique ID
        name: s.name, 
        quantity: s.quantity || 1, 
        price: s.price || 0, 
        category: 'Manuel',
        subServices: []
      }));
    
    // Add to existing selected services
    const updatedServices = [...(selectedServices || []), ...newServices];
    setSelectedServices(updatedServices);
    
    // Update quantities and prices
    const newQuantities = { ...quantities };
    const newPrices = { ...customPrices };
    
    newServices.forEach(service => {
      newQuantities[service.id] = service.quantity;
      newPrices[service.id] = service.price;
    });
    
    setQuantities(newQuantities);
    setCustomPrices(newPrices);
    
    // Close modals
    setShowServiceMethodModal(false);
    setServiceMode(null);
    setManualServices([{ name: '', quantity: 1, price: 0 }]); // Reset form
  };

  // Cancel commande
  const handleAnnuler = () => {
    if (!selectedClient && Object.keys(quantities).length === 0) {
      navigate("/");
      return;
    }
    setOpenCancelModal(true);
  };

  // Handle quote selection
  const handleQuoteSelect = (quote) => {
    setSelectedQuote(quote);

    console.log('🎯 Loading quote services:', quote.services);

    // Validate quote data
    if (!quote || !quote.services) {
      console.error('❌ Invalid quote data:', quote);
      return;
    }

    // Populate the form with quote data - user can then modify (add/remove) services
    if (quote.services && quote.services.length > 0) {
      // Convert quote services back to quantities and prices
      const quantitiesFromQuote = {};
      const pricesFromQuote = {};
      const selectedFromQuote = [];

      quote.services.forEach((service, idx) => {
        // Skip if service data is incomplete
        if (!service || typeof service !== 'object') {
          console.log('⚠️ Skipping invalid service data:', service);
          return;
        }

        if (!service.name || service.price === undefined || service.price === null) {
          console.log('⚠️ Skipping incomplete service data:', service);
          return;
        }

        console.log('🔍 Looking for service:', service.name, 'price:', service.price);

        // Find matching service in catalogues - try multiple matching strategies
        let matchingService = null;

        // First try to match by service ID (if available in quote)
        if (service.id) {
          matchingService = allServices.find(s => s && s.id === service.id);
          if (matchingService) {
            console.log('✅ Found matching service by ID:', matchingService.name, 'ID:', matchingService.id);
          }
        }

        // If no ID match, try exact name + price match
        if (!matchingService) {
          matchingService = allServices.find(s =>
            s && s.name && s.name === service.name &&
            (Math.abs(parseFloat(s.price || 0) - parseFloat(service.price || 0)) < 0.01)
          );
          if (matchingService) {
            console.log('✅ Found matching service by name+price:', matchingService.name, 'ID:', matchingService.id);
          }
        }

        // If no exact match, try case-insensitive name match
        if (!matchingService) {
          matchingService = allServices.find(s =>
            s && s.name && service.name &&
            s.name.toLowerCase() === service.name.toLowerCase() &&
            (Math.abs(parseFloat(s.price || 0) - parseFloat(service.price || 0)) < 0.01)
          );
          if (matchingService) {
            console.log('✅ Found matching service by case-insensitive name+price:', matchingService.name, 'ID:', matchingService.id);
          }
        }

        // If still no match, try partial name match
        if (!matchingService) {
          matchingService = allServices.find(s =>
            s && s.name && service.name &&
            (s.name.toLowerCase().includes(service.name.toLowerCase()) ||
             service.name.toLowerCase().includes(s.name.toLowerCase()))
          );
          if (matchingService) {
            console.log('✅ Found matching service by partial name:', matchingService.name, 'ID:', matchingService.id);
          }
        }

        if (matchingService) {
          quantitiesFromQuote[matchingService.id] = service.quantity;
          pricesFromQuote[matchingService.id] = parseFloat(service.price || matchingService.basePrice || matchingService.price || 0);

          selectedFromQuote.push({
            id: matchingService.id,
            name: matchingService.name || matchingService.title || service.name,
            price: pricesFromQuote[matchingService.id],
            category: matchingService.category,
            quantity: service.quantity || 1,
            subServices: Array.isArray(service.subServices) ? service.subServices : [],
            packId: null,
          });
        } else {
          const syntheticId = `devis-${quote._id}-${idx}`;
          const p = parseFloat(service.price || 0);
          const q = service.quantity || 1;
          quantitiesFromQuote[syntheticId] = q;
          pricesFromQuote[syntheticId] = p;
          selectedFromQuote.push({
            id: syntheticId,
            name: service.name || 'Service',
            price: p,
            category: 'Devis',
            quantity: q,
            subServices: Array.isArray(service.subServices) ? service.subServices : [],
            packId: null,
          });
        }
      });

      console.log('📊 Final quantities from quote:', quantitiesFromQuote);
      setQuantities(quantitiesFromQuote);
      setCustomPrices(pricesFromQuote);

      // Load sub-services from quote
      const subServicesFromQuote = {};
      quote.services.forEach((service, idx) => {
        if (service.subServices && service.subServices.length > 0) {
          // Find matching service to get its ID (reuse the same matching logic)
          let matchingService = null;

          // First try to match by service ID (if available in quote)
          if (service.id) {
            matchingService = allServices.find(s => s && s.id === service.id);
          }

          // If no ID match, try name + price match
          if (!matchingService) {
            matchingService = allServices.find(s =>
              s && s.name && s.name === service.name &&
              (Math.abs(parseFloat(s.price || 0) - parseFloat(service.price || 0)) < 0.01)
            );
          }

          // If no exact match, try case-insensitive name match
          if (!matchingService) {
            matchingService = allServices.find(s =>
              s && s.name && service.name &&
              s.name.toLowerCase() === service.name.toLowerCase() &&
              (Math.abs(parseFloat(s.price || 0) - parseFloat(service.price || 0)) < 0.01)
            );
          }

          // If still no match, try partial name match
          if (!matchingService) {
            matchingService = allServices.find(s =>
              s && s.name && service.name &&
              (s.name.toLowerCase().includes(service.name.toLowerCase()) ||
               service.name.toLowerCase().includes(s.name.toLowerCase()))
            );
          }

          if (matchingService) {
            subServicesFromQuote[matchingService.id] = service.subServices;
          } else {
            const syntheticId = `devis-${quote._id}-${idx}`;
            subServicesFromQuote[syntheticId] = service.subServices;
          }
        }
      });
      console.log('🔧 Sub-services from quote:', subServicesFromQuote);
      setSelectedSubServices(subServicesFromQuote);

      // Store preselected services into context to immediately reflect in panier
      if (selectedFromQuote.length > 0) {
        console.log('🔄 Setting selectedServices from quote:', selectedFromQuote);
        setSelectedServices(selectedFromQuote);
        // Ensure priceHT and tax calculations are populated when loading a quote
        try {
          const totalHT = quote.totalHT != null
            ? parseFloat(quote.totalHT)
            : selectedFromQuote.reduce((sum, s) => sum + (parseFloat(s.price || 0) * (s.quantity || 1)), 0);
          const TVA = quote.TVA != null ? parseFloat(quote.TVA) : 20;
          const TVAM = Math.round(((totalHT * TVA) / 100 + Number.EPSILON) * 100) / 100;
          const priceTTC = quote.totalTTC != null ? parseFloat(quote.totalTTC) : Math.round(((totalHT + TVAM) + Number.EPSILON) * 100) / 100;
          // populate context values
          if (typeof setPriceHT === 'function') setPriceHT(totalHT);
          if (typeof setCalculs === 'function') setCalculs(prev => ({
            ...prev,
            TVA,
            TVAM,
            frais: quote.frais || prev.frais || 0,
            remise: quote.remise || prev.remise || 0,
            priceTTC
          }));
          console.log('🧾 Loaded quote totals into context:', { totalHT, TVA, TVAM, priceTTC });
        } catch (e) {
          console.warn('Could not populate priceHT/calculs from quote', e);
        }
      }
    } else {
      // If quote has no services, start with empty quantities and sub-services
      console.log('📭 Quote has no services');
      setQuantities({});
      setSelectedSubServices({});
    }
  };

  // Handle quote deselection
  const handleQuoteDeselect = () => {
    setSelectedQuote(null);
    setQuantities({});
  };

  // Continue to step 2
  const handleContinuer = async () => {
    setIsValidatingQuote(true);

    try {
      // If there's a selected quote, update it with current services and status
      if (selectedQuote) {
        console.log('📝 Updating quote with current services and validating:', selectedQuote.idDevis);

        // Calculate current totals
        const currentTotalHT = selectedServices.reduce((total, service) =>
          total + (parseFloat(service.price) * service.quantity), 0
        );
        const TVA = 20; // Fixed VAT rate
        const TVAAmount = (currentTotalHT * TVA) / 100;
        const currentTotalTTC = currentTotalHT + TVAAmount;

        // Prepare updated quote data
        const updatedQuoteData = {
          services: selectedServices.map(service => ({
            id: service.id, // Include service ID for better matching
            name: service.name,
            quantity: service.quantity,
            price: parseFloat(service.price),
            subServices: service.subServices || []
          })),
          totalHT: currentTotalHT,
          TVA: TVA,
          totalTTC: currentTotalTTC,
          status: 'validated'
        };

        console.log('📊 Updated quote data:', updatedQuoteData);

        const updateResponse = await authFetch(
          `http://localhost:5000/api/devis/${selectedQuote._id}`,
          {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedQuoteData)
          },
          logout
        );

        if (!updateResponse || !updateResponse.ok) {
          const errorData = updateResponse ? await updateResponse.json() : { message: 'Erreur réseau' };
          throw new Error(`Erreur lors de la validation du devis: ${errorData.message}`);
        }

        console.log('✅ Quote updated and validated successfully');
      }

      // Ensure selected services are stored in context before navigation
      const hasContextSelection = selectedServices && selectedServices.length > 0;
      if (!hasContextSelection) {
        const fallback = selectedServicesFromQuantities;
        if (fallback && fallback.length > 0) {
          setSelectedServices(fallback);
        }
      }
      // Preserve mode (e.g., services) when navigating to step 2
      const nextUrl = mode === 'services' ? '/commande/étape-2?mode=services' : '/commande/étape-2';
      navigate(nextUrl);

    } catch (error) {
      console.error('❌ Error updating quote:', error);
      alert(`Erreur lors de la validation du devis: ${error.message}`);
    } finally {
      setIsValidatingQuote(false);
    }
  };

  // Open modal with filtered services
  const handleOpenCategoryModal = () => {
    // Get active filters (category names that are checked)
    const filters = Array.isArray(serviceFilter) ? serviceFilter : [];

    console.log('========== MODAL FILTER DEBUG ==========');
    console.log('Selected filters:', filters);
    console.log('All catalogues:', catalogues);
    console.log('Catalogue names:', catalogues.map(c => c.name));

    // If no filters selected, show error message
    if (filters.length === 0) {
      alert('⚠️ Veuillez sélectionner au moins une catégorie de service');
      console.log('No category selected - user must select at least one');
      return;
    }

    let filtered = [];

    // Try exact match first
    let matchedCatalogues = catalogues.filter(cat => filters.includes(cat.name));
    console.log('Exact matched catalogues:', matchedCatalogues);
    
    // If no exact matches, try case-insensitive match
    if (matchedCatalogues.length === 0) {
      console.log('No exact matches found, trying case-insensitive...');
      matchedCatalogues = catalogues.filter(cat => 
        filters.some(f => cat.name.toLowerCase() === f.toLowerCase())
      );
      console.log('Case-insensitive matched catalogues:', matchedCatalogues);
    }
    
    filtered = matchedCatalogues.flatMap(cat => cat.services);

    console.log('Filtered services count:', filtered.length);
    console.log('Filtered services:', filtered);
    console.log('========== END DEBUG ==========');
    
    setCategoryModalServices(filtered);
    setOpenEnhancedSelector(true);
  };

  // Toggle service in panier from modal checkbox
  const handleToggleServiceInModal = (serviceId) => {
    setQuantities((prev) => {
      const currentQty = prev[serviceId] || 0;
      const newQty = currentQty > 0 ? 0 : 1;
      return {
        ...prev,
        [serviceId]: newQty,
      };
    });
  };

  return (
    <>
      <SecondHeader title="Création de Commande" description="Étape 1/2" onBack={() => navigate("/")} />
      <main className="px-6 py-8 pb-32">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left column: Client selection + Services catalogue */}
            <div className="lg:col-span-2 space-y-8">
              {/* Client Selection */}
              <CommandeSelectClient
                clients={clients}
                onClientSelect={setSelectedClient}
                onNewClientClick={() => setIsAddClientModalOpen(true)}
                selectedClient={selectedClient}
              />

              {/* Quote Selection */}
              {selectedClient && mode !== 'services' && availableQuotes.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm border border-primary/10 p-6">
                  <h3 className="text-lg font-semibold text-navy mb-4">
                    Devis existants pour {selectedClient.name}
                  </h3>

                  {!selectedQuote ? (
                    <div className="space-y-3">
                      <p className="text-sm text-violet-deep mb-4">
                        Sélectionnez un devis existant pour le modifier, ou créez-en un nouveau :
                      </p>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                        <div className="text-sm text-blue-700">
                          <i className="ri-information-line mr-1"></i>
                          <strong>Modifier un devis :</strong> Les services existants seront préservés, mais vous pourrez en ajouter ou supprimer selon vos besoins.
                        </div>
                      </div>

                      <div className="grid gap-3">
                        {availableQuotes.map(quote => (
                          <div
                            key={quote._id}
                            className="border border-primary/20 rounded-lg p-4 hover:border-primary/40 hover:bg-primary/5 transition-colors cursor-pointer group"
                            onClick={() => handleQuoteSelect(quote)}
                          >
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="font-semibold text-navy mb-1 group-hover:text-primary transition-colors">
                                  {quote.idDevis}
                                </div>
                                <div className="text-sm text-violet-deep mb-2">
                                  {quote.services?.length || 0} service(s) • Total: {quote.total?.toFixed(2) || '0.00'} DH
                                </div>
                                <div className="text-xs text-gray-500 mb-2">
                                  Créé le {new Date(quote.createdAt).toLocaleDateString('fr-FR')}
                                </div>
                                <div className="text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                  Cliquez pour modifier ce devis
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                  Brouillon
                                </span>
                                <i className="ri-edit-line text-primary group-hover:scale-110 transition-transform"></i>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 pt-4 border-t border-primary/10">
                        <button
                          onClick={() => {
                            // Start with empty services for new quote
                            setSelectedQuote(null);
                            setQuantities({});
                            setSelectedSubServices({});
                          }}
                          className="w-full bg-primary hover:bg-blue-600 text-white px-4 py-3 rounded-lg font-semibold transition-colors"
                        >
                          Créer un nouveau devis
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                              <i className="ri-check-line text-green-600"></i>
                            </div>
                            <div>
                              <div className="font-semibold text-navy">
                                Devis sélectionné: {selectedQuote.idDevis}
                              </div>
                              <div className="text-sm text-violet-deep">
                                Services originaux: {selectedQuote.services?.length || 0} service(s)
                              </div>
                            </div>
                          </div>

                          <div className="bg-white/50 rounded-lg p-3 border border-green-200">
                            <div className="text-sm text-green-700 mb-3">
                              <i className="ri-information-line mr-1"></i>
                              Services sélectionnés :
                            </div>

                            {/* Current selected services */}
                            <div className="space-y-2 mb-4">
                              {console.log('🔍 Rendering services - selectedServices:', selectedServices?.length, 'selectedServicesFromQuantities:', selectedServicesFromQuantities?.length)}
                              {((selectedServices && selectedServices.length > 0) || (selectedServicesFromQuantities.length > 0)) ? (
                              ( (selectedServices && selectedServices.length > 0) ? selectedServices : selectedServicesFromQuantities ).map((service, index) => {
                                const isFromOriginalQuote = selectedQuote?.services?.some(s =>
                                  (s.id && s.id === service.id) || (s.name === service.name && s.price === service.price)
                                );
                                const originalQty = selectedQuote?.services?.find(s =>
                                  (s.id && s.id === service.id) || (s.name === service.name && s.price === service.price)
                                )?.quantity || 0;

                                return (
                                  <div key={service.id || index} className="flex items-center justify-between bg-white/70 rounded-lg p-2 border border-green-200">
                                    <div className="flex-1">
                                      <div className="flex items-center space-x-2">
                                        <div className="text-sm font-medium text-navy">{service.name}</div>
                                        {isFromOriginalQuote && originalQty === service.quantity && (
                                          <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">
                                            Original
                                          </span>
                                        )}
                                        {!isFromOriginalQuote && (
                                          <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">
                                            Nouveau
                                          </span>
                                        )}
                                        {isFromOriginalQuote && originalQty !== service.quantity && (
                                          <span className="text-xs bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded-full">
                                            Modifié
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-xs text-violet-deep">{service.price} DH × {service.quantity} = {(service.price * service.quantity).toFixed(2)} DH</div>
                                      {service.subServices && service.subServices.length > 0 && (
                                        <div className="text-xs text-blue-600 mt-1">
                                          <span className="font-medium">Éléments inclus:</span> {service.subServices.join(', ')}
                                        </div>
                                      )}
                                    </div>

                                    <div className="flex items-center justify-center">
                                      <span className="px-3 py-1 bg-gray-100 rounded-full font-medium text-navy text-sm">
                                        {service.quantity}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })
                              ) : (
                                <div className="text-center py-4 text-violet-deep text-sm">
                                  Aucun service sélectionné. Utilisez le bouton ci-dessous pour ajouter des services.
                                </div>
                              )}
                            </div>

                            {mode !== 'services' && (
                              <div className="border-t border-green-200 pt-3 space-y-2">
                                <button
                                  onClick={() => {
                                    setShowServiceMethodModal(true);
                                    setServiceMode(null); // Reset mode when opening modal
                                  }}
                                  className="w-full bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
                                >
                                  <i className="ri-add-circle-line"></i>
                                  <span>Ajouter de nouveaux services</span>
                                </button>

                                <div className="text-xs text-center text-violet-deep">
                                  Sélectionnez les services souhaités
                                </div>
                              </div>
                            )}
                            {/* Current totals display */}
                            <div className="mt-3 p-3 bg-gray-50 border border-gray-200 rounded">
                              <div className="text-sm text-gray-700 mb-2">
                                <strong>Total actuel :</strong>
                              </div>
                              <div className="text-lg font-bold text-navy">
                                {((selectedServices && selectedServices.length > 0 ? selectedServices : selectedServicesFromQuantities)
                                  .reduce((total, service) => total + (parseFloat(service.price) * service.quantity), 0)
                                  .toFixed(2))} DH HT
                              </div>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={handleQuoteDeselect}
                          className="text-red-500 hover:text-red-700 transition-colors flex-shrink-0 ml-4"
                          title="Désélectionner ce devis"
                        >
                          <i className="ri-close-line text-xl"></i>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Services Catalogue Section - Only show when requested */}
              {showServicesCatalog && (
                <div className="bg-white rounded-lg shadow-sm border border-primary/10 p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-navy">Catalogue des Services</h3>
                    {mode !== 'services' && (
                      <button
                        onClick={() => setShowServicesCatalog(false)}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <i className="ri-close-line text-xl"></i>
                      </button>
                    )}
                  </div>
                  <Services
                    searchValue=""
                    onSearchChange={() => {}}
                    serviceFilter={serviceFilter}
                    setServiceFilter={setServiceFilter}
                    isSelectable={true}
                    onPrepareDevis={() => {
                      // Always open EnhancedServiceSelector for service selection
                      setOpenEnhancedSelector(true);
                      // Hide catalog after selection (only in quote mode)
                      if (mode !== 'services') {
                        setShowServicesCatalog(false);
                      }
                    }}
                    catalogues={catalogues}
                  />
                </div>
              )}
            </div>

      {/* Right column: Panier Summary */}
            <SelectedService
              selectedServices={selectedServices && selectedServices.length > 0 ? selectedServices : selectedServicesFromQuantities}
              onPreview={() => {
                const hasServices = (selectedServices && selectedServices.length > 0) || (selectedServicesFromQuantities.length > 0);
                if (selectedClient && hasServices) {
                  setOpenPreview(true);
                }
              }}
              generatePDF={generatePDF}
              onToggleGeneratePDF={setGeneratePDF}
            />
          </div>
        </div>
      </main>

      {/* Modal: Category Services Selection */}
      {openCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center px-4 py-6" style={{ zIndex: 99999 }}>
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto" style={{ boxShadow: '0 10px 40px rgba(0,0,0,0.3)' }}>
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-primary/10 p-6">
              <h3 className="text-xl font-semibold text-navy mb-1">Services par catégorie</h3>
              <p className="text-sm text-violet-deep">
                {serviceFilter.length === 0
                  ? "Tous les services sont affichés"
                  : `Filtres appliqués: ${serviceFilter.join(", ")} — résultats: ${categoryModalServices.length}`}
              </p>
            </div>

            {/* Modal Body: Services List */}
            <div className="p-6 space-y-3">
              {categoryModalServices.length === 0 ? (
                <div className="text-center py-12 text-violet-deep">
                  <p>Aucun service trouvé pour les catégories sélectionnées.</p>
                </div>
              ) : (
                categoryModalServices.map(s => {
                  const isChecked = !!(quantities[s.id] > 0);
                  return (
                    <div
                      key={s.id}
                      className={`flex items-start gap-4 p-4 border rounded-lg transition ${
                        isChecked ? 'border-primary bg-primary/5' : 'border-primary/20 hover:border-primary/50'
                      }`}
                    >
                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleServiceInModal(s.id)}
                        className="w-5 h-5 mt-1 flex-shrink-0"
                      />

                      {/* Service Info */}
                      <div className="flex-grow min-w-0">
                        <h4 className="font-semibold text-navy">
                          {s.name || s.title}
                        </h4>
                        <p className="text-sm text-violet-deep mt-1">
                          {s.description || (s.details && s.details.length > 0 ? s.details.join(', ') : (s.items && s.items.length > 0 ? `${s.items.length} items` : 'Pas de description'))}
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-xs bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">
                            {s.category || 'Sans catégorie'}
                          </span>
                          <span className="text-sm font-medium text-navy">
                            {s.basePrice || s.price || 0} DH
                          </span>
                        </div>
                      </div>

                      {/* Quantity Display (only if checked) */}
                      {isChecked && (
                        <div className="flex items-center justify-center flex-shrink-0">
                          <span className="px-2 py-1 bg-gray-100 rounded-full text-sm font-medium text-navy">
                            {quantities[s.id] || 1}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white border-t border-primary/10 p-6 flex justify-end gap-3">
              <button
                onClick={() => setOpenCategoryModal(false)}
                className="px-6 py-2 border border-primary/20 text-violet-deep rounded-lg hover:bg-primary/5 transition"
              >
                Fermer
              </button>
              <button
                onClick={() => setOpenCategoryModal(false)}
                className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-blue-600 transition"
              >
                ✓ Sélections appliquées
              </button>
            </div>
          </div>
        </div>
      )}

      {openEnhancedSelector && (
        <EnhancedServiceSelector
          onClose={() => setOpenEnhancedSelector(false)}
          client={selectedClient || {}}
          showOnlySelected={!!(selectedServices && selectedServices.length > 0)}
          filteredCategories={serviceFilter}
          showCreateQuoteButton={false}
          initialSelected={(selectedServices && selectedServices.length > 0
            ? selectedServices
            : selectedServicesFromQuantities.map(s => ({
                id: s.id,
                name: s.name || s.title,
                price: parseFloat(s.price || 0),
                category: s.category,
                quantity: s.quantity || 1,
                subServices: (selectedSubServices && selectedSubServices[s.id]) ? selectedSubServices[s.id] : [],
              }))
          )}
          onServicesSelected={(servicesSelected) => {
            // Merge selected services with existing ones.
            // If a selected service already exists, update its quantity/price and merge sub-services.
            const existingServices = selectedServices || [];
            const combinedServices = [...existingServices];

            const findIndexByIdOrMatch = (svc) => {
              if (!svc) return -1;
              const id = svc.id || svc._id;
              // Try exact id match first
              if (id) {
                const idx = combinedServices.findIndex(s => s && (s.id === id || s._id === id));
                if (idx !== -1) return idx;
              }

              // Fallback: try matching by name + price (case-insensitive)
              const name = (svc.name || svc.title || "").toString().toLowerCase();
              const price = parseFloat(svc.price || svc.basePrice || svc.price || 0);
              return combinedServices.findIndex(s => {
                if (!s) return false;
                const sName = (s.name || s.title || "").toString().toLowerCase();
                const sPrice = parseFloat(s.price || s.basePrice || 0) || 0;
                if (sName && name && sName === name && Math.abs(sPrice - price) < 0.01) return true;
                // also accept partial name matches
                if (sName && name && (sName.includes(name) || name.includes(sName))) return true;
                return false;
              });
            };

            const newQuantities = { ...quantities };
            const newPrices = { ...customPrices };

            const normalizeSubName = (sub) => {
              if (!sub && sub !== 0) return "";
              if (typeof sub === 'string') return sub;
              if (typeof sub === 'object') return (sub.name || sub.title || sub.code || JSON.stringify(sub));
              return String(sub);
            };

            servicesSelected.forEach((service) => {
              const incomingSubsRaw = Array.isArray(service.subServices) ? service.subServices : [];
              const incomingSubs = incomingSubsRaw.map(normalizeSubName).filter(s => s);
              const idx = findIndexByIdOrMatch(service);

              if (idx === -1) {
                // New service -> push into combined list
                const toAdd = {
                  id: service.id || service._id || `tmp-${Date.now()}-${Math.random()}`,
                  name: service.name || service.title || service.name,
                  price: service.price || service.basePrice || 0,
                  category: service.category || service.packCategory || service.category,
                  quantity: service.quantity || 1,
                  subServices: incomingSubs || [],
                  packId: service.packId || null,
                  isPack: service.isPack || false,
                };
                combinedServices.push(toAdd);
                if (toAdd.id) {
                  newQuantities[toAdd.id] = toAdd.quantity;
                  newPrices[toAdd.id] = toAdd.price;
                }
              } else {
                // Existing service -> update price/quantity and merge sub-services
                const existing = { ...combinedServices[idx] };
                existing.price = service.price !== undefined ? service.price : existing.price;
                existing.quantity = service.quantity !== undefined ? service.quantity : (existing.quantity || 1);

                // Merge sub-services uniquely (store as strings)
                const existingSubs = Array.isArray(existing.subServices) ? existing.subServices.map(normalizeSubName) : [];
                const mergedSet = new Set(existingSubs.filter(s => s));
                incomingSubs.forEach((s) => mergedSet.add(s));
                existing.subServices = Array.from(mergedSet);
                combinedServices[idx] = existing;

                if (existing.id) {
                  newQuantities[existing.id] = existing.quantity;
                  newPrices[existing.id] = existing.price;
                }
              }
            });

            // Update selected sub-services mapping so step 2 can display them
            const newSelectedSubServices = { ...(selectedSubServices || {}) };
            servicesSelected.forEach((service) => {
              const id = service.id || service._id;
              const incomingSubs = Array.isArray(service.subServices) ? service.subServices : [];
              if (id && incomingSubs.length > 0) {
                newSelectedSubServices[id] = incomingSubs;
              }
            });

            setQuantities(newQuantities);
            setCustomPrices(newPrices);
            setSelectedServices(combinedServices);
            setSelectedSubServices(newSelectedSubServices);

            // Close modals
            setOpenEnhancedSelector(false);
            setShowServiceMethodModal(false);
            setServiceMode(null);
          }}
        />
      )}

      {/* Devis Preview Modal */}
      {selectedClient && selectedServices.length > 0 && openPreview && (
        <DevisPreview
          selectedClient={selectedClient}
          selectedServices={selectedServices}
          prixHT={priceHT}
          calculs={calculs}
          onClose={() => setOpenPreview(false)}
        />
      )}

      {/* Add Client Modal */}
      {isAddClientModalOpen && (
        <AddClientModal
          onClose={() => setIsAddClientModalOpen(false)}
          onSubmit={ajouterClient}
        />
      )}

      {/* Cancel Commande Modal */}
      {openCancelModal && (
        <CancelCommandeModal
          onClose={() => setOpenCancelModal(false)}
          onConfirm={() => {
            setOpenCancelModal(false);
            setSelectedClient(null);
            setQuantities({});
            setServiceFilter([]);
            navigate("/");
          }}
        />
      )}

      {/* Footer with Action Buttons */}
      <AddCommandeFooter
        buttonText={selectedQuote ? "Valider le devis et continuer" : "Continuer vers Étape 2"}
        disabled={!( ((selectedServices && selectedServices.length > 0) || selectedServicesFromQuantities.length > 0) && selectedClient) || isValidatingQuote}
        onNext={handleContinuer}
        onCancel={handleAnnuler}
        successModal={isValidatingQuote}
      />

      {/* Devis Preview Modal */}
      {selectedClient && selectedServices.length > 0 && openPreview && (
        <DevisPreview
          selectedClient={selectedClient}
          selectedServices={selectedServices}
          prixHT={priceHT}
          onClose={() => setOpenPreview(false)}
        />
      )}

      {/* Add Client Modal */}
      {isAddClientModalOpen && (
        <AddClientModal
          onClose={() => setIsAddClientModalOpen(false)}
          onSubmit={ajouterClient}
        />
      )}

      {/* Cancel Commande Modal */}
      {openCancelModal && (
        <CancelCommandeModal
          onClose={() => setOpenCancelModal(false)}
          onConfirm={() => {
            setOpenCancelModal(false);
            setSelectedClient(null);
            setSelectedQuote(null);
            setQuantities({});
            setServiceFilter([]);
            navigate("/");
          }}
        />
      )}

      {/* Service Selection Method Modal */}
      {showServiceMethodModal && !serviceMode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-navy">Sélection des Services</h3>
              <button 
                onClick={() => {
                  setShowServiceMethodModal(false);
                  setServiceMode(null);
                }}
                className="text-gray-500 hover:text-gray-700 text-xl"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-3">
              <button
                className={`w-full p-4 rounded-lg border ${serviceMode === 'existing' ? 'bg-primary text-white border-primary' : 'border-primary/30 text-navy'}`}
                onClick={() => setServiceMode('existing')}
              >
                Sélectionner depuis le catalogue
              </button>
              <button
                className={`w-full p-4 rounded-lg border ${serviceMode === 'manual' ? 'bg-primary text-white border-primary' : 'border-primary/30 text-navy'}`}
                onClick={() => setServiceMode('manual')}
              >
                Création manuelle
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Manual Service Entry Modal */}
      {serviceMode === 'manual' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-navy">Sélection des Services</h2>
              <button 
                onClick={() => {
                  setServiceMode(null);
                  setManualServices([{ name: '', quantity: 1, price: 0 }]);
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="text-sm text-violet-deep">Ajoutez un ou plusieurs services manuels. Chaque ligne comprend désignation, quantité et prix unitaire. Le total HT est calculé automatiquement.</div>
              <div className="space-y-2">
                {manualServices.map((s, i) => (
                  <div key={i} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end bg-gray-50 border border-gray-200 rounded-lg p-3">
                    <div className="md:col-span-6">
                      <label className="text-xs text-gray-600">Désignation</label>
                      <input
                        type="text"
                        value={s.name}
                        onChange={(e) => updateManualRow(i, 'name', e.target.value)}
                        className="w-full px-3 py-2 border rounded"
                        placeholder="Ex: Conseil, Installation, etc."
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-xs text-gray-600">Qté</label>
                      <input
                        type="number"
                        min="1"
                        value={s.quantity}
                        onChange={(e) => updateManualRow(i, 'quantity', e.target.value)}
                        className="w-full px-3 py-2 border rounded"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="text-xs text-gray-600">Prix unitaire (DH)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={s.price}
                        onChange={(e) => updateManualRow(i, 'price', e.target.value)}
                        className="w-full px-3 py-2 border rounded"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <div className="text-xs text-gray-600">Total HT</div>
                      <div className="font-semibold text-navy">{((s.quantity || 0) * (s.price || 0)).toFixed(2)} DH</div>
                    </div>
                    <div className="md:col-span-12 flex justify-between">
                      <button onClick={() => removeManualRow(i)} className="text-red-600 hover:text-red-800 text-sm">Supprimer</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between">
                <button onClick={addManualRow} className="px-3 py-2 border border-primary/30 rounded hover:bg-primary/5">Ajouter une ligne</button>
                <div className="text-sm">Total HT: <span className="font-bold text-navy">{manualTotalHT.toFixed(2)} DH</span></div>
              </div>
              <div className="flex justify-end">
                <button 
                  onClick={continueWithManual}
                  className="px-6 py-2 bg-primary text-white rounded hover:bg-secondary"
                >
                  Continuer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Enhanced Service Selector (existing services) */}
      {serviceMode === 'existing' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-navy">Catalogue des Services</h2>
              <button 
                onClick={() => {
                  setServiceMode(null);
                  setShowServicesCatalog(true);
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ✕
              </button>
            </div>
            <Services
              searchValue=""
              onSearchChange={() => {}}
              serviceFilter={serviceFilter}
              setServiceFilter={setServiceFilter}
              isSelectable={true}
              onPrepareDevis={() => {
                setOpenEnhancedSelector(true);
                setServiceMode(null);
                setShowServiceMethodModal(false);
                setShowServicesCatalog(false); // Also close the services catalog
              }}
              catalogues={catalogues}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default AddCommandeFSPage;
