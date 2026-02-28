import { useState } from 'react';

function TableTasks({ searchValue, onSearchChange, commandeFilter, setCommandeFilter, selectedDate, setSelectedDate, sortOrder, setSortOrder }) {
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    return (
   
                <div className="p-6 border-b border-primary/10">
                    <div className="flex items-center justify-between">
                        <h3 className="text-xl font-semibold text-navy">
                        Liste des Tâches
                        </h3>
                        <div className="flex items-center space-x-3">
                        <div className="relative">
                            <input
                            type="text"
                            placeholder="Rechercher..."
                            value={searchValue}
                            onChange={(e) => onSearchChange(e.target.value)}                            
                            className="pl-10 pr-4 py-2 border border-primary/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                            />
                            <div
                            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 flex items-center justify-center"
                            >
                            <i className="ri-search-line text-violet-deep ri-sm"></i>
                            </div>
                        </div>

                        <div className="relative">
                            <input
                            type="date"
                            //placeholder="Rechercher..."
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}                            
                            className="pl-10 pr-4 py-2 border border-primary/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                            />
                            <div
                            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 flex items-center justify-center"
                            >
                            <i className="ri-search-line text-violet-deep ri-sm"></i>
                            </div>
                        </div>

                        <div className="relative">
                        <button
                            onClick={() => setShowFilterMenu(!showFilterMenu)}
                            className="px-4 py-3 border border-primary/20 rounded-lg hover:bg-primary/5 transition-colors flex items-center space-x-2 bg-white"
                        >
                            <i className="ri-filter-line text-violet-deep"></i>
                            <span className="text-violet-deep font-medium">Filtres</span>
                            <i className={`ri-arrow-down-s-line text-violet-deep transition-transform duration-200 ${showFilterMenu ? 'rotate-180' : ''}`}></i>
                        </button>

                        {showFilterMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-white border border-primary/10 rounded-lg shadow-lg z-10">
                            <ul className="py-1 text-sm text-navy">
                                <li>
                                <button
                                    onClick={() => {
                                    setCommandeFilter("Tous");
                                    setShowFilterMenu(false);
                                    }}
                                    className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${commandeFilter === "Tous" ? 'font-semibold text-primary' : ''}`}
                                >
                                    Tous
                                </button>
                                </li>
                                <li>
                                <button
                                    onClick={() => {
                                    setCommandeFilter("En attente");
                                    setShowFilterMenu(false);
                                    }}
                                    className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${commandeFilter === "En attente" ? 'font-semibold text-primary' : ''}`}
                                >
                                    En attente
                                </button>
                                </li>
                                <li>
                                <button
                                    onClick={() => {
                                    setCommandeFilter("En cours");
                                    setShowFilterMenu(false);
                                    }}
                                    className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${commandeFilter === "En cours" ? 'font-semibold text-primary' : ''}`}
                                >
                                    En cours
                                </button>
                                </li>
                                <li>
                                <button
                                    onClick={() => {
                                    setCommandeFilter("Terminé");
                                    setShowFilterMenu(false);
                                    }}
                                    className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${commandeFilter === "Terminé" ? 'font-semibold text-primary' : ''}`}
                                >
                                    Terminé
                                </button>
                                </li>
                                <li>
                                <button
                                    onClick={() => {
                                    setCommandeFilter("Bloqué");
                                    setShowFilterMenu(false);
                                    }}
                                    className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${commandeFilter === "Bloqué" ? 'font-semibold text-primary' : ''}`}
                                >
                                    Bloqué
                                </button>
                                </li>                                                                
                            </ul>
                            </div>
                        )}
                        </div>

                        <div className="relative">
                            <button onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}>
                                Trier par date {sortOrder === "asc" ? "↑" : "↓"}
                            </button>                           
                        </div>

                        </div>
                    </div>
                </div>

    );
}

export default TableTasks;