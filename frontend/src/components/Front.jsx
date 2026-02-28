import React from 'react';
import HeroSlider from './HeroSlider.jsx';
import PrimaryButton from './PrimaryButton.jsx';

function Front({title, description, buttonText, direction, onOpenModal, onSubmit, isFactureExist, onOpenAdminModal, extraButton = null, className = "", buttonIcon = "ri-add-line"}) {

    return (
      <>
        <HeroSlider title={title} description={description} ctaText={buttonText} onCta={onOpenModal} className={className} buttonIcon={buttonIcon} />
        <div className="mt-6 flex items-center justify-between mb-8">
          {direction === '' ? null : (
            direction === 'pdf' ? (
              <div className="flex items-center space-x-3">
                <button
                  onClick={onOpenModal}
                  id="preview-btn"
                  className="bg-white border border-gray-200 text-gray-700 px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-colors hover:bg-gray-50 flex items-center space-x-2 shadow-sm"
                >
                  <i className="ri-eye-line"></i>
                  <span>Aperçu</span>
                </button>

                <button
                  onClick={onSubmit}
                  className={`${
                    isFactureExist ? 'bg-red-600 hover:bg-red-700' : 'bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-primary'
                  } text-white px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all flex items-center space-x-2 shadow-lg`}
                >
                  <i className={isFactureExist ? 'ri-delete-bin-line' : 'ri-file-pdf-line'}></i>
                  <span>{isFactureExist ? 'Supprimer Facture' : 'Enregistrer Facture'}</span>
                </button>
              </div>
            ) : direction === 'TwoModels' ? (
              <div className="flex items-center space-x-3">
                <button
                  onClick={onOpenModal}
                  className="bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-primary text-white px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all flex items-center space-x-2 shadow-lg"
                >
                  <i className="ri-user-add-line"></i>
                  <span>{buttonText}</span>
                </button>

                <button
                  onClick={onOpenAdminModal}
                  className="bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-primary text-white px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all flex items-center space-x-2 shadow-lg"
                >
                  <i className="ri-user-add-line"></i>
                  <span>Ajouter Admin</span>
                </button>
              </div>
            ) : (
              <button
                onClick={direction}
                className="bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-primary text-white px-6 py-3 rounded-xl font-medium whitespace-nowrap transition-all flex items-center space-x-2 shadow-lg"
              >
                <i className="ri-add-line"></i>
                <span>{buttonText}</span>
              </button>
            )
          )}

        </div>
      </>
    );
}

export default Front;