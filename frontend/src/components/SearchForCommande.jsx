import { useEffect, useState, useRef } from "react";

function SearchForCommande({ clients = [], onCommandeSelect, selectedCommande }) {
  const [search, setSearch] = useState("");
  const [filteredCommandes, setFilteredCommandes] = useState([]); // [{ client, commande }]
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef();


  function formatCommandeDate(dateString) {
      if (!dateString) return 'N/A';

      const date = new Date(dateString);
      if (isNaN(date)) return 'Date invalide';

      return `${date.toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: 'long',
          year: 'numeric'
      })} à ${date.toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit'
      })}`;
  }

  useEffect(() => {
    if (search.trim() === "") {
      setFilteredCommandes([]);
      setShowDropdown(false);
    } else {
      const results = [];

      clients.forEach(client => {
        (client.commandes || []).forEach(commande => {
          if (commande && commande.id && commande.id.toLowerCase().includes(search.toLowerCase())) {
            results.push({ client, commande });
          }
        });
      });

      setFilteredCommandes(results);
      setShowDropdown(true);
    }
  }, [search, clients]);

  function handleSelect(item) {
    setShowDropdown(false);
    setSearch("");
    if (onCommandeSelect) onCommandeSelect(item); // item = { client, commande }
  }

  function handleReset() {
    setSearch("");
    if (onCommandeSelect) onCommandeSelect(null);
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-primary/10 p-6 relative">
      <h2 className="text-lg font-semibold text-navy mb-6">Chercher Commande</h2>

      {!selectedCommande && (
        <div className="space-y-4">
          <div className="relative" ref={dropdownRef}>
            <input
              type="text"
              id="client-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher une commande existante..."
              className="w-full pl-10 pr-4 py-3 border border-primary/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 flex items-center justify-center">
              <i className="ri-search-line text-violet-deep ri-sm"></i>
            </div>

            {showDropdown && filteredCommandes.length > 0 && (
              <div className="absolute top-full left-0 right-0 bg-white border border-primary/20 rounded-lg shadow-lg mt-1 z-10 max-h-60 overflow-y-auto">
                <div className="p-2">
                  {filteredCommandes.map(({ client, commande }) => (
                    <div
                      key={commande.id}
                      className="client-card p-3 rounded-lg cursor-pointer hover:bg-primary/5"
                      onClick={() => handleSelect({ client, commande })}
                    >
                      <div className="font-medium text-navy">{commande.id}</div>
                      <div className="text-sm text-violet-deep">{formatCommandeDate(commande.date)}</div>
                      <div className="text-xs text-navy/60">Client : {client.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {selectedCommande && (
        <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="font-semibold text-navy">{selectedCommande.commande.id}</div>
              <div className="text-sm text-violet-deep">{formatCommandeDate(selectedCommande.commande.date)}</div>
              {/* <div className="text-sm text-navy/60">{selectedCommande.client.name} — {selectedCommande.client.email}</div>
              <div className="text-sm text-navy/60">{selectedCommande.client.phone}</div> */}
            </div>
            <button
              onClick={handleReset}
              className="text-red-400 hover:text-red-600 transition-colors"
            >
              <i className="ri-close-line w-6 h-6"></i>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchForCommande;
