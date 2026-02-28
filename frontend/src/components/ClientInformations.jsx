function ClientInformations({name, email, phone, entreprise, adresse}) {
    return (
            <div
              className="bg-white rounded-lg p-6 shadow-sm border border-primary/10"
            >
              <h3 className="text-lg font-semibold text-navy mb-4">
                Informations Client
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-violet-deep mb-2"
                    >Nom complet
                  </label>
                  <input
                    readOnly
                    type="text"
                    value={name}
                    className="w-full px-4 py-3 border border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-violet-deep mb-2"
                    >Entreprise
                  </label>
                  <input
                    readOnly
                    type="text"
                    value={entreprise || "Non spécifiée"}
                    className="w-full px-4 py-3 border border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-violet-deep mb-2"
                    >Email
                  </label>
                  <input
                    readOnly
                    type="email"
                    value={email}
                    className="w-full px-4 py-3 border border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-violet-deep mb-2"
                    >Téléphone
                  </label>
                  <input
                    readOnly
                    type="tel"
                    value={phone}
                    className="w-full px-4 py-3 border border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-violet-deep mb-2"
                    >Adresse de facturation
                  </label>
                  <textarea
                    readOnly
                    rows="3"
                    value={adresse || "Non spécifiée"}
                    className="w-full px-4 py-3 border border-primary/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm resize-none"
                  />
                </div>

              </div>
            </div>
    );
}
export default ClientInformations;