function AddClientSuccess() {
    return (
    <div
      id="success-modal"
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 "
    >
      <div
        className="bg-white rounded-lg p-8 max-w-md mx-4 text-center success-animation"
      >
        <div
          className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <i className="ri-check-line text-green-600 ri-xl"></i>
        </div>
        <h3 className="text-lg font-semibold text-navy mb-2">
          Client créé avec succès !
        </h3>
        <p className="text-violet-deep mb-6">
          Le client a été ajouté à votre base de données. Redirection en
          cours...
        </p>
        <div className="flex items-center justify-center space-x-2">
          <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
          <div
            className="w-2 h-2 bg-primary rounded-full animate-bounce"
            style="animation-delay: 0.1s"
          ></div>
          <div
            className="w-2 h-2 bg-primary rounded-full animate-bounce"
            style="animation-delay: 0.2s"
          ></div>
        </div>
      </div>
    </div>        
    );
}
export default AddClientSuccess;