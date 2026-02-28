import React, { useState, useEffect } from "react";
import html2pdf from "html2pdf.js";
import html2canvas from "html2canvas";
import n2words from "n2words";
import { authFetch } from "../utils/authFetch";
import ClientTypeSelectionModal from "./ClientTypeSelectionModal";
import ClientSelectionModal from "./ClientSelectionModal";
import EnhancedServiceSelector from "./EnhancedServiceSelector";
import DevisModel from "./DevisModel";
import SuccessModal from "./SuccessModal";
import logo from "../assets/facture-logo.png";
import filigrane from "../assets/filigraneLogo.png";

// Component for multi-step devis preparation flow
const PrepareDevisFlow = ({ onClose, existingQuote = null, onSuccess = null }) => {
  const [step, setStep] = useState(existingQuote ? 3 : 1); // Start at step 3 if editing
  const [clientType, setClientType] = useState(existingQuote ? existingQuote.type : null); // 'individual' or 'company'
  const [client, setClient] = useState(existingQuote ? {
    _id: existingQuote.idClient,
    name: existingQuote.clientName,
    entreprise: existingQuote.clientEntreprise,
    email: existingQuote.clientEmail,
    phone: existingQuote.clientPhone,
    adresse: existingQuote.clientAdresse,
    type: existingQuote.type
  } : null);
  const [services, setServices] = useState(existingQuote ? existingQuote.services.map(service => ({
    id: service.id || `service-${Math.random()}`,
    name: service.name,
    price: service.price,
    quantity: service.quantity || 1,
    category: service.category || 'Service',
    subServices: service.subServices || []
  })) : []);
  const [totalHT, setTotalHT] = useState(existingQuote ? existingQuote.services.reduce((sum, s) => sum + (s.price * (s.quantity || 1)), 0) : 0);
  const [serviceMode, setServiceMode] = useState(null);
  const [manualServices, setManualServices] = useState([{ name: '', quantity: 1, price: 0 }]);
  const TVA = 20; // Fixed VAT rate of 20%
  // remise is now stored as percentage (0-100)
  const [remise, setRemise] = useState(() => {
    const existingRemise = existingQuote ? existingQuote.remise || 0 : 0;
    // If remise > 100, it's likely a legacy fixed amount - set to 0 for now
    // TODO: Add migration script to convert existing fixed amounts to percentages
    return existingRemise > 100 ? 0 : existingRemise;
  });
  const [frais, setFrais] = useState(existingQuote ? existingQuote.frais || 0 : 0);
  const [idDevis, setIdDevis] = useState(existingQuote ? existingQuote.idDevis || existingQuote._id : `DEV-0001-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [savedDevis, setSavedDevis] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Fetch complete client data when editing
  useEffect(() => {
    if (existingQuote && existingQuote.idClient && client) {
      authFetch(`http://localhost:5000/api/clients/${existingQuote.idClient}`)
        .then(res => res?.json())
        .then(clientData => {
          if (clientData) {
            setClient(clientData);
          }
        })
        .catch(err => {
          console.warn('Could not fetch complete client data:', err);
        });
    }
  }, [existingQuote]);

  const handleClientTypeSelect = (type) => {
    setClientType(type);
    setStep(2);
  };

  const handleClientSubmit = (clientData) => {
    setClient(clientData);
    setStep(3);
  };

  const handleServicesSelected = (selectedServices, total) => {
    setServices(selectedServices);
    setTotalHT(total);
    setStep(4);
  };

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
    // Manual services should only exist within this quote, not in global catalog
    const mapped = manualServices
      .filter(s => s && s.name && (s.quantity || 0) > 0)
      .map(s => ({ name: s.name, quantity: s.quantity || 1, price: s.price || 0, subServices: [] }));
    setServices(mapped);
    setTotalHT(manualTotalHT);
    setStep(4);
  };

  const handleBackToServices = () => {
    setStep(3);
  };

  const handleBackToClientType = () => {
    setStep(1);
    setClientType(null);
    setClient(null);
  };

  const calculateTotals = () => {
    const tvAmount = (totalHT * TVA) / 100;
    const totalAfterTVA = totalHT + tvAmount;
    const remiseAmount = (totalAfterTVA * remise) / 100; // remise is now percentage
    const totalAfterRemise = totalAfterTVA - remiseAmount;
    const totalTTC = totalAfterRemise + frais;
    return {
      TVAAmount: tvAmount,
      totalAfterTVA,
      remiseAmount, // calculated amount from percentage
      totalAfterRemise,
      totalTTC,
    };
  };

  const totals = calculateTotals();

  const handleSaveAndDownload = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Prepare devis data
      const devisData = {
        clientName: client.name || client.entreprise,
        clientId: client._id,
        clientCIN: client.cin,
        clientEmail: client.email,
        clientPhone: client.phone,
        clientEntreprise: client.entreprise,
        clientAdresse: client.adresse,
        type: client.type || clientType,
        services: services.map((s) => ({
          id: s.id,
          name: s.name,
          category: s.category,
          quantity: s.quantity,
          price: s.price,
          subServices: (s.subServices || []).map((sub) => {
            const n = typeof sub === 'object' ? (sub.title || sub.name || sub.code || '') : sub;
            return { name: n, price: 0, quantity: 1 };
          }),
        })),
        totalHT,
        TVA,
        totalTTC: totals.totalTTC,
        remise,
        frais,
      };

      // Save devis to database (POST for new, PUT for existing)
      const isEditing = !!existingQuote;
      const method = isEditing ? "PUT" : "POST";
      const url = isEditing ? `http://localhost:5000/api/devis/${existingQuote._id || existingQuote.id}` : "http://localhost:5000/api/devis";

      const res = await authFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(devisData),
      });

      if (!res || !res.ok) {
        throw new Error("Erreur lors de la sauvegarde du devis");
      }

      const savedData = await res.json();
      setSavedDevis(savedData);
      setIdDevis(savedData.idDevis);

      // Generate and download PDF
      setTimeout(() => {
        try {
          const element = document.getElementById("invoice-preview");
          if (!element) {
            console.error("Devis preview element not found");
            setError("Erreur: L'aperçu du devis n'a pas pu être trouvé");
            return;
          }

          console.log("Starting PDF generation for:", savedData.idDevis);

          const opt = {
            margin: 0,
            filename: `Devis-${savedData.idDevis}.pdf`,
            image: { type: "jpeg", quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true, logging: false },
            jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
            pagebreak: { mode: ["css", "legacy"], avoid: [".no-break"] }
          };

          html2pdf()
            .set(opt)
            .from(element)
            .save()
            .then(() => {
              console.log("PDF generated successfully");
              // Set success message and show modal
              const message = `Devis ${savedData.idDevis} créé et téléchargé avec succès!`;
              setSuccessMessage(message);
              setShowSuccessModal(true);
              
              // Trigger success callback if provided
              if (onSuccess) {
                onSuccess(message);
              }

              // Close after a moment
              setTimeout(() => {
                setShowSuccessModal(false);
                onClose();
              }, 2000);
            })
            .catch((pdfError) => {
              console.error("PDF generation error:", pdfError);
              setError(`Erreur lors de la génération du PDF: ${pdfError.message}`);
              setIsLoading(false);
            });
        } catch (pdfErr) {
          console.error("Error in PDF generation:", pdfErr);
          setError(`Erreur: ${pdfErr.message}`);
          setIsLoading(false);
        }
      }, 1000);
    } catch (err) {
      console.error("Error saving devis:", err);
      setError(err.message || "Une erreur s'est produite");
    } finally {
      setIsLoading(false);
    }
  };

  // Step Indicator Component
  const StepIndicator = () => (
    <div className="fixed top-0 left-0 right-0 bg-gradient-to-r from-primary to-secondary h-1 z-40">
      <div
        className="h-full bg-white transition-all duration-300"
        style={{ width: `${((4 - step) / 4) * 100}%` }}
      ></div>
    </div>
  );

  // Step 1: Client Type Selection
  if (step === 1) {
    return (
      <React.Fragment>
        <StepIndicator />
        <ClientTypeSelectionModal
          onClose={onClose}
          onSelectClientType={handleClientTypeSelect}
        />
      </React.Fragment>
    );
  }

  // Step 2: Client Selection
  if (step === 2) {
    return (
      <React.Fragment>
        <StepIndicator />
        <ClientSelectionModal
          clientType={clientType}
          onClose={handleBackToClientType}
          onSelectClient={handleClientSubmit}
        />
      </React.Fragment>
    );
  }

  // Step 3: Service Selection
  if (step === 3) {
    return (
      <React.Fragment>
        <StepIndicator />
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-full max-w-5xl shadow-xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-navy">Sélection des Services</h2>
              <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">✕</button>
            </div>

            <div className="p-6">
              <div className="flex gap-3 mb-4">
                <button
                  className={`px-4 py-2 rounded-lg border ${serviceMode === 'existing' ? 'bg-primary text-white border-primary' : 'border-primary/30 text-navy'}`}
                  onClick={() => setServiceMode('existing')}
                >
                  Sélectionner depuis le catalogue
                </button>
                <button
                  className={`px-4 py-2 rounded-lg border ${serviceMode === 'manual' ? 'bg-primary text-white border-primary' : 'border-primary/30 text-navy'}`}
                  onClick={() => setServiceMode('manual')}
                >
                  Créer un devis manuel
                </button>
              </div>

              {serviceMode === 'existing' && (
                <EnhancedServiceSelector
                  onClose={onClose}
                  onServicesSelected={handleServicesSelected}
                  client={client}
                  showCreateQuoteButton={false}
                />
              )}
              {serviceMode === 'manual' && (
                <div className="space-y-4">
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
                    <button onClick={continueWithManual} className="px-6 py-2 bg-primary text-white rounded hover:bg-secondary">Continuer</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </React.Fragment>
    );
  }

  // Step 4: Review and Download
  return (
    <React.Fragment>
      <StepIndicator />
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg w-full max-w-5xl shadow-xl max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex justify-between items-center p-6 border-b border-gray-200 flex-shrink-0">
            <h2 className="text-2xl font-bold text-navy">Aperçu et Calcul du Devis</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ✕
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
              {/* Left: Devis Preview */}
              <div className="order-2 lg:order-1">
                <div
                  id="invoice-preview"
                  className="invoice-preview p-20 mx-auto"
                  style={{
                    width: "210mm",
                    height: "296mm",
                    backgroundColor: "white",
                    position: "relative",
                    overflow: "hidden",
                    boxShadow: "0 0 10px rgba(0,0,0,0.15)"
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <img
                      src={filigrane}
                      alt="VioletVision Watermark"
                      className="w-9/12 opacity-5 object-contain"
                    />
                  </div>
                  <div className="flex justify-between items-start p-0 relative z-10">
                    <div className="flex items-center space-x-4">
                      <img src={logo} alt="VioletVision Logo" className="h-16 w-auto" />
                    </div>
                    <div className="text-right">
                      <h1 className="text-sm text-violet-darker font-medium mb-2">DEVIS N° {idDevis}</h1>
                      <div className="text-sm text-black space-y-0 mt-5">
                        <p className="font-medium"><span className="font-medium">Date:</span> {new Date().toISOString().split("T")[0]}</p>
                        <p className="font-medium">{client.name || client.entreprise || "Client"}</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-0 relative z-10 mt-20">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b-2 border-black">
                          <th className="text-left py-2 px-2 font-bold text-black text-lg">Qté.</th>
                          <th className="text-left py-2 px-2 font-semibold text-black text-lg">Désignation</th>
                          <th className="text-right py-2 px-2 font-semibold text-black text-lg">Prix (DH HT)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {services.map((s, i) => (
                          <tr key={i} className="border-b border-black">
                            <td className="py-4 px-2 text-black text-sm font-medium align-top">{s.quantity}</td>
                            <td className="py-4 px-2 text-black text-sm align-top">{s.name}</td>
                            <td className="py-4 px-2 text-right text-black text-sm font-medium align-top">{(s.price * s.quantity).toFixed(2)} DH</td>
                          </tr>
                        ))}
                        <tr>
                          <td className="py-3 px-2 font-semibold text-violet-darker text-lg" colSpan={2}>Total Général :</td>
                          <td className="py-3 px-2 text-right font-semibold text-violet-darker text-sm">{totalHT.toFixed(2)} DH</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="absolute bottom-40 right-0 left-0 px-20 no-break">
                    <div className="flex justify-between p-0 relative z-10">
                      <div className="w-1/2 px-4">
                        <p className="text-sm text-black leading-relaxed">
                          Arrêtée la présente facture à la somme de<br />
                          <span className="font-medium">{n2words(Math.floor(totals.totalTTC), { lang: "fr" })} dirhams</span>
                        </p>
                      </div>
                      <div className="w-1/2">
                        <div className="space-y-2 text-right">
                          <div className="flex justify-between">
                            <span className="text-black font-medium text-sm">Prix total ( HT ) :</span>
                            <span className="text-black font-medium text-sm">{totalHT.toFixed(2)} DH</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-black font-medium text-sm">TVA {TVA}% :</span>
                            <span className="text-black font-medium text-sm">{totals.TVAAmount.toFixed(2)} DH</span>
                          </div>
                          {remise > 0 && (
                            <div className="flex justify-between">
                              <span className="text-black font-medium text-sm">Remise {remise}% :</span>
                              <span className="text-black font-medium text-sm">-{totals.remiseAmount.toFixed(2)} DH</span>
                            </div>
                          )}
                          {frais > 0 && (
                            <div className="flex justify-between">
                              <span className="text-black font-medium text-sm">Frais Supplémentaires :</span>
                              <span className="text-black font-medium text-sm">{frais.toFixed(2)} DH</span>
                            </div>
                          )}
                          <div className="flex justify-between border-t border-black pt-2">
                            <span className="text-black font-bold text-sm">Total ( TTC ) :</span>
                            <span className="text-black font-bold text-sm">{totals.totalTTC.toFixed(2)} DH</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="absolute bottom-4 right-0 left-0 px-20 no-break">
                    <div className="flex justify-between items-center text-[0.5rem] text-gray-600 font-bold border-t border-black py-1 z-10 space-x-3">
                      <span>ICE 003649343000048</span>
                      <span>RC 656881</span>
                      <span>IF 66184701</span>
                      <span>Tél: +212 700- 45 29 90| +212 520-10 54 30</span>
                      <span>E-mail: info@violetvision.ma</span>
                      <span>www.violetvision.ma</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Calculation Panel */}
            <div className="order-1 lg:order-2 flex flex-col gap-4">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-navy mb-4">Paramètres de Calcul</h3>

                {/* Total HT */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-navy mb-2">
                    Total HT
                  </label>
                  <input
                    type="number"
                    value={totalHT}
                    readOnly
                    className="w-full px-3 py-2 border border-primary/20 rounded-lg bg-gray-100 text-navy"
                  />
                  <p className="text-xs text-gray-600 mt-1">
                    {services.length} service(s) sélectionné(s)
                  </p>
                </div>

                {/* TVA */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-navy mb-2">
                    TVA (%)
                  </label>
                  <div className="w-full px-3 py-2 bg-gray-100 border border-primary/20 rounded-lg text-navy font-semibold">
                    {TVA}%
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    = {totals.TVAAmount.toFixed(2)} DH
                  </p>
                </div>

                {/* Remise */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-navy mb-2">
                    Remise (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={remise}
                    onChange={(e) => setRemise(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
                    className="w-full px-3 py-2 border border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <p className="text-xs text-gray-600 mt-1">Pourcentage de réduction (0-100%)</p>
                </div>

                {/* Frais */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-navy mb-2">
                    Frais Supplémentaires (DH)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={frais}
                    onChange={(e) => setFrais(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full px-3 py-2 border border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <p className="text-xs text-gray-600 mt-1">Ex: Livraison, Installation</p>
                </div>

                {/* Total TTC */}
                <div className="p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg border border-primary/20 mt-4">
                  <p className="text-sm text-gray-700 mb-1">Total TTC</p>
                  <p className="text-3xl font-bold text-primary">
                    {totals.totalTTC.toFixed(2)} DH
                  </p>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                    {error}
                  </div>
                )}

                {/* Back and Save Buttons */}
                <div className="flex flex-col gap-2 mt-6">
                  <button
                    onClick={handleBackToServices}
                    className="px-4 py-2 border border-primary/20 text-navy rounded-lg hover:bg-primary/5 transition"
                  >
                    ← Retour aux services
                  </button>
                  <button
                    onClick={handleSaveAndDownload}
                    disabled={isLoading}
                    className="w-full px-6 py-3 bg-primary text-white rounded-lg hover:bg-secondary transition disabled:opacity-50 font-semibold"
                  >
                    {isLoading
                      ? "Sauvegarde et génération..."
                      : "💾 Sauvegarder et Télécharger"}
                  </button>
                </div>
              </div>

              {/* Services Summary */}
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h4 className="font-semibold text-navy mb-3">Services ({services.length})</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {services.map((s, idx) => (
                    <div key={idx} className="text-sm flex justify-between">
                      <span className="text-gray-700">
                        {s.name} × {s.quantity}
                      </span>
                      <span className="font-medium text-navy">
                        {(s.price * s.quantity).toFixed(2)} DH
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Success Modal */}
      {showSuccessModal && (
        <SuccessModal
          title="Succès"
          description={successMessage}
          type="success"
          onClose={() => setShowSuccessModal(false)}
        />
      )}
    </React.Fragment>
  );
};

export default PrepareDevisFlow;
