function AddCommandeFooter({disabled, buttonText, onNext, successModal, onCancel}) {
    return (
    <div
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-primary/10 px-6 py-4 z-40"
    >
      <div className="max-w-2xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-primary rounded-full"></div>
            <span className="text-sm text-violet-deep">Création en cours</span>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-primary/30 text-violet-deep hover:bg-primary/5 !rounded-button font-medium whitespace-nowrap transition-colors"
          >
            Annuler
          </button>
          <button
            type="submit"
            className={`bg-primary hover:bg-secondary text-white px-8 py-3 !rounded-button font-medium whitespace-nowrap transition-colors flex items-center space-x-2 ${(disabled || successModal) ? "opacity-50 cursor-not-allowed" : ""}`}
            disabled={disabled || successModal}
            onClick={onNext}
          >
            {successModal
              ? <><span>Création en cours...</span>
              <div className="w-4 h-4 flex items-center justify-center">
              <i className="ri-loader-4-line ri-sm animate-spin"></i>
              </div> </>
              : <span>{buttonText}</span>        
            } 
            
          </button>
        </div>
      </div>
    </div>        
    );
}
export default AddCommandeFooter;