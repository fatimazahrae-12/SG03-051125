import React from "react";

const ClientTypeSelectionModal = ({ onClose, onSelectClientType }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-2xl shadow-xl">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-navy">Créer un devis</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ✕
          </button>
        </div>

        <div className="p-8">
          <div className="text-center mb-8">
            <h3 className="text-xl font-semibold text-navy mb-2">
              Sélectionnez le type de client
            </h3>
            <p className="text-violet-deep">
              Choisissez le type de client pour personnaliser le formulaire de création de devis
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Individual Client Option */}
            <div
              onClick={() => onSelectClientType('individual')}
              className="border-2 border-primary/20 rounded-xl p-6 hover:border-primary hover:bg-primary/5 transition-all duration-200 cursor-pointer group"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                  <i className="ri-user-line text-2xl text-primary"></i>
                </div>
                <h4 className="text-lg font-semibold text-navy mb-2">
                  Client Particulier
                </h4>
                <p className="text-sm text-violet-deep mb-4">
                  Pour les particuliers souhaitant créer un devis personnalisé
                </p>
                <div className="text-primary font-medium">
                  Sélectionner →
                </div>
              </div>
            </div>

            {/* Company Client Option */}
            <div
              onClick={() => onSelectClientType('company')}
              className="border-2 border-primary/20 rounded-xl p-6 hover:border-primary hover:bg-primary/5 transition-all duration-200 cursor-pointer group"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
                  <i className="ri-building-line text-2xl text-primary"></i>
                </div>
                <h4 className="text-lg font-semibold text-navy mb-2">
                  Client Entreprise
                </h4>
                <p className="text-sm text-violet-deep mb-4">
                  Pour les entreprises et sociétés commerciales
                </p>
                <div className="text-primary font-medium">
                  Sélectionner →
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="w-full px-4 py-3 border border-primary/20 text-navy rounded-lg hover:bg-primary/5 transition"
            >
              Annuler
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientTypeSelectionModal;



