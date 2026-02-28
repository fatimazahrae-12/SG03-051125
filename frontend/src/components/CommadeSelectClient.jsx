import { useEffect, useState, useRef } from "react";

function CommandeSelectClient({ clients=[], onClientSelect, onNewClientClick, selectedClient }) {
  const [search, setSearch] = useState("");
  const [filteredClients, setFilteredClients] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef();

  useEffect(() => {
    if (search.trim() === "") {
      setFilteredClients([]);
      setShowDropdown(false);
    } else {
      const results = (clients || []).filter(client => {
        if (!client) return false;
        const searchTerm = search.toLowerCase();
        const clientName = String(client.name || client.entreprise || '').trim();
        return clientName.toLowerCase().includes(searchTerm);
      });
      setFilteredClients(results);
      setShowDropdown(true);
    }
  }, [search, clients]);

  function handleSelect(client) {
    setShowDropdown(false);
    setSearch("");
    if (onClientSelect) onClientSelect(client);
  }

  function handleReset() {
    setSearch("");
    if (onClientSelect) onClientSelect(null);
  }

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-primary/10 p-8 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-secondary/10 rounded-full -translate-y-16 translate-x-16"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-violet-deep/5 to-primary/5 rounded-full translate-y-12 -translate-x-12"></div>

      <div className="relative z-10">
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
            <i className="ri-user-line text-white text-lg"></i>
          </div>
          <div>
            <h2 className="text-xl font-bold text-navy">Information Client</h2>
            <p className="text-sm text-violet-deep">Sélectionnez ou créez un client</p>
          </div>
        </div>

        {!selectedClient && (
          <div className="space-y-6">
            <div className="relative" ref={dropdownRef}>
              <div className="relative">
                <input
                  type="text"
                  id="client-search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher un client existant..."
                  className="w-full pl-12 pr-4 py-4 border-2 border-primary/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200 bg-gray-50 hover:bg-white"
                />
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                  <i className="ri-search-line text-primary"></i>
                </div>
                {search && (
                  <button
                    onClick={() => setSearch("")}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <i className="ri-close-line"></i>
                  </button>
                )}
              </div>

              {showDropdown && filteredClients.length > 0 && (
                <div className="absolute top-full left-0 right-0 bg-white border-2 border-primary/20 rounded-xl shadow-2xl mt-2 z-20 max-h-64 overflow-y-auto animate-fadeIn">
                  <div className="p-2">
                    {filteredClients.map(client => (
                      <div
                        key={client._id}
                        className="client-card p-4 rounded-lg cursor-pointer hover:bg-gradient-to-r hover:from-primary/10 hover:to-secondary/10 transition-all duration-200 border border-transparent hover:border-primary/20 group"
                        onClick={() => handleSelect(client)}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full flex items-center justify-center group-hover:from-primary/30 group-hover:to-secondary/30 transition-all duration-200">
                            <i className="ri-user-line text-primary"></i>
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-navy group-hover:text-primary transition-colors">
                              {client?.type === 'company' ? (client?.entreprise || 'Entreprise') : (client?.name || 'Client')}
                            </div>
                            <div className="text-sm text-violet-deep">
                              {client?.type === 'company' ? 'Entreprise' : 'Particulier'}
                            </div>
                          </div>
                          <i className="ri-arrow-right-line text-primary opacity-0 group-hover:opacity-100 transition-opacity duration-200"></i>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl blur-sm"></div>
              <button
                className="relative w-full flex items-center justify-center space-x-3 p-4 border-2 border-dashed border-primary/40 rounded-xl text-primary hover:border-primary hover:bg-gradient-to-r hover:from-primary/5 hover:to-secondary/5 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg"
                onClick={onNewClientClick}
              >
                <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                  <i className="ri-add-line text-primary text-lg"></i>
                </div>
                <span className="font-semibold">Créer un nouveau client</span>
                <i className="ri-arrow-right-line text-primary"></i>
              </button>
            </div>
          </div>
        )}

        {selectedClient && (
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-green-50 to-primary/5 rounded-xl"></div>
            <div className="relative p-6 bg-white/80 backdrop-blur-sm rounded-xl border border-green-200 shadow-lg">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-lg">
                    <i className="ri-check-line text-white text-lg"></i>
                  </div>
                  <div>
                    <div className="font-bold text-lg text-navy">
                      {selectedClient?.type === 'company' ? (selectedClient?.entreprise || 'Entreprise') : (selectedClient?.name || 'Client')}
                    </div>
                    <div className="text-sm text-green-600 font-medium">Client sélectionné</div>
                  </div>
                </div>
                <button
                  onClick={handleReset}
                  className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-red-50 text-red-400 hover:text-red-600 transition-all duration-200"
                >
                  <i className="ri-close-line text-lg"></i>
                </button>
              </div>

              <div className="space-y-3">
                {selectedClient?.entreprise && (
                  <div className="flex items-center space-x-2 text-sm">
                    <i className="ri-building-line text-primary w-4"></i>
                    <span className="text-violet-deep">{selectedClient.entreprise}</span>
                  </div>
                )}
                {selectedClient?.email && (
                  <div className="flex items-center space-x-2 text-sm">
                    <i className="ri-mail-line text-primary w-4"></i>
                    <span className="text-violet-deep">{selectedClient.email}</span>
                  </div>
                )}
                {selectedClient?.phone && (
                  <div className="flex items-center space-x-2 text-sm">
                    <i className="ri-phone-line text-primary w-4"></i>
                    <span className="text-violet-deep">{selectedClient.phone}</span>
                  </div>
                )}
                {selectedClient?.adresse && (
                  <div className="flex items-center space-x-2 text-sm">
                    <i className="ri-map-pin-line text-primary w-4"></i>
                    <span className="text-violet-deep">{selectedClient.adresse}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CommandeSelectClient;
