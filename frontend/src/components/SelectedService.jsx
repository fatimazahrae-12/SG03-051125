import { useCommande } from "../context/CommandeContext";

function SelectedService({ selectedServices, onPreview, onToggleGeneratePDF, generatePDF, onGeneratePDF }) {
  const { setPriceHT } = useCommande();

  console.log('🛒 SelectedService received services:', selectedServices?.length || 0, selectedServices);

  const subtotal = selectedServices.reduce(
    (acc, s) => acc + parseFloat(s.price) * s.quantity,
    0
  );

  setPriceHT(subtotal); // Met à jour le prix HT dans le contexte


  return (
    <div className="lg:col-span-1">
      <div
        className="bg-white rounded-lg shadow-sm border border-primary/10 p-6 sticky top-24"
      >
        <h3 className="text-lg font-semibold text-navy mb-6">
          Récapitulatif de Commande
        </h3> 
        <div id="order-summary" className="space-y-4">
            {selectedServices.length === 0 &&
            <div className="text-center text-violet-deep py-8">
              <div
                className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3"
              >
                <i className="ri-shopping-cart-line text-primary ri-xl"></i>
              </div>
              <p className="text-sm">Aucun service sélectionné</p>
            </div>          
            }
            {selectedServices.length>0 && selectedServices.map(service => {
              const price = parseFloat(service.price);
              const total = price * service.quantity;
              return (
                <div key={service.id} className="py-3 border-b border-primary/10 last:border-b-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="font-medium text-navy text-sm mb-1">{service.name}</div>
                      <div className="text-xs text-violet-deep mb-2">
                        {service.quantity} × {price.toFixed(2)} DH
                      </div>

                      {/* Display sub-services in order summary */}
                      {service.subServices && service.subServices.length > 0 && (
                        <div className="mb-2">
                          <div className="text-xs text-violet-deep font-medium mb-1">
                            Sous-services:
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {service.subServices.map((subService, idx) => {
                              const subServiceName = typeof subService === 'object'
                                ? subService.title || subService.name || subService.code
                                : subService;
                              return (
                                <span
                                  key={idx}
                                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary"
                                >
                                  {subServiceName}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Display service details if available */}
                      {service.details && service.details.length > 0 && (
                        <div className="text-xs text-violet-deep bg-primary/5 rounded px-2 py-1">
                          {service.details.join(" • ")}
                        </div>
                      )}
                    </div>
                    <div className="font-bold text-navy text-right ml-4">
                      {total.toFixed(2)} DH
                    </div>
                  </div>
                </div>
              );
            })}  
        </div> 
        {selectedServices.length > 0 && (
        <div
          className="border-t border-primary/10 pt-4 mt-6"
        >
          <div
            className="flex justify-between text-lg font-semibold text-navy  pt-2"
          >
            <span>Sous-total HT</span>
            <span >DH {subtotal.toFixed(2)}</span>
          </div>

          <div className="mt-6 ">
            <button
              onClick={onPreview}
              id="preview-btn"
              className="bg-white border border-primary/20 text-violet-deep w-full py-2 px-4 !rounded-button font-medium whitespace-nowrap transition-colors hover:bg-primary/5 space-x-2"
            >
              <i className="ri-eye-line"></i>
              <span>Aperçu</span>
            </button>

            <div className="flex items-center justify-between mt-6">
              <label className="text-sm font-medium text-violet-deep">
                📄 Générer automatiquement un PDF
              </label>
              <button
                type="button"
                onClick={() => onToggleGeneratePDF(!generatePDF)}
                className={`
                  relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 
                  ${generatePDF ? 'bg-violet-600' : 'bg-gray-300'} 
                `}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 
                    ${generatePDF ? 'translate-x-6' : 'translate-x-1'}`}
                />
              </button>
            </div>

            {/* <button
              onClick={onGeneratePDF}
              className="bg-primary hover:bg-secondary text-white w-full py-2 px-4 !rounded-button font-medium whitespace-nowrap transition-colors space-x-2"
            >
              <i className='ri-file-pdf-line'></i>
              <span>Générer Devis</span>
            </button>  */}
          </div>

        </div>        
        )}   
      </div>      
    </div>
  );
}

export default SelectedService;
