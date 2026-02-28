import { createContext, use, useContext, useState } from "react";

// Création du contexte
const CommandeContext = createContext();

// Hook personnalisé pour accéder facilement au contexte
export const useCommande = () => useContext(CommandeContext);

// Provider qui enveloppera l’app
export const CommandeProvider = ({ children }) => {
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedQuote, setSelectedQuote] = useState(null);
  const [selectedMembresByService, setSelectedMembresByService] = useState({});
  const [quantities, setQuantities] = useState({});
  const [customPrices, setCustomPrices] = useState({});
  const [priceHT, setPriceHT] = useState(0);
  const [generatePDF, setGeneratePDF] = useState(false);
  const [calculs, setCalculs] = useState({
      TVA: 20, // Fixed VAT rate of 20%
      TVAM: 0,
      remise: 0,
      remiseM: 0,
      frais: 0,
      priceTTC: 0
  }); 

  return (
    <CommandeContext.Provider
      value={{
        selectedClient,
        setSelectedClient,
        selectedServices,
        setSelectedServices,
        selectedQuote,
        setSelectedQuote,
        selectedMembresByService,
        setSelectedMembresByService ,
        quantities,
        setQuantities,
        customPrices,
        setCustomPrices,
        priceHT,
        setPriceHT,
        generatePDF,
        setGeneratePDF,
        calculs,
        setCalculs
      }}
    >
      {children}
    </CommandeContext.Provider>
  );
};
