function CancelCommandeModal({onClose, onConfirm}) {
    return (
        <div
        className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 "
        >
        <div
            className="bg-white rounded-lg p-8 max-w-md mx-4 text-center success-animation"
        >
            <div
            className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4"
            >
            <i className="ri-alert-line text-red-600 ri-xl"></i>
            </div>
            <h3 className="text-lg font-semibold text-navy mb-2">
            Confirmation d’annulation
            </h3>
            <p className="text-violet-deep mb-6">
                Êtes-vous sûr de vouloir annuler la création de cette commande ? Toutes les données saisies seront perdues.
            </p>


            <div className="flex justify-center gap-4 mt-6">
                <button
                    onClick={onClose}
                    className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 transition"
                >
                    Fermer
                </button>
                <button
                    onClick={onConfirm}
                    className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition"
                >
                    Confirmer
                </button>
            </div>

        </div>
        </div>  
    );
}
export default CancelCommandeModal;