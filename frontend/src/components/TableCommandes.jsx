import { useState } from 'react';

function TableCommandes({ searchValue, onSearchChange, commandeFilter, setCommandeFilter, selectedDate, setSelectedDate, sortOrder, setSortOrder }) {
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    return (
        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-bold text-navy">
                        Liste Commandes
                    </h3>
                    <button 
                        className="md:hidden p-2 rounded-lg hover:bg-gray-200 transition-colors"
                        onClick={() => setShowMobileMenu(!showMobileMenu)}
                    >
                        <i className={`ri-${showMobileMenu ? 'close' : 'menu'}-line text-gray-700 text-xl`}></i>
                    </button>
                </div>
                
                <div className={`flex flex-col md:flex-row gap-4 ${showMobileMenu ? 'flex' : 'hidden md:flex'}`}>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Rechercher..."
                            value={searchValue}
                            onChange={(e) => onSearchChange(e.target.value)}                            
                            className="w-full md:w-64 pl-12 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-transparent shadow-sm"
                        />
                        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 flex items-center justify-center">
                            <i className="ri-search-line text-gray-500 ri-sm"></i>
                        </div>
                    </div>

                    <div className="relative">
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}                            
                            className="w-full md:w-48 pl-12 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-transparent shadow-sm"
                        />
                        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4 h-4 flex items-center justify-center">
                            <i className="ri-calendar-line text-gray-500 ri-sm"></i>
                        </div>
                    </div>

                    <div className="relative">
                        <button
                            onClick={() => setShowFilterMenu(!showFilterMenu)}
                            className="w-full md:w-auto px-5 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center md:justify-start space-x-2 bg-white shadow-sm"
                        >
                            <i className="ri-filter-line text-gray-600"></i>
                            <span className="text-gray-700 font-medium">Filtres</span>
                            <i className={`ri-arrow-down-s-line text-gray-600 transition-transform duration-200 ${showFilterMenu ? 'rotate-180' : ''}`}></i>
                        </button>

                        {showFilterMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-2xl z-10">
                                <ul className="py-2 text-sm text-gray-800">
                                    <li>
                                        <button
                                            onClick={() => {
                                                setCommandeFilter("Tous");
                                                setShowFilterMenu(false);
                                            }}
                                            className={`w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-colors ${commandeFilter === "Tous" ? 'font-semibold text-primary bg-primary/10' : ''}`}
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
                                            className={`w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-colors ${commandeFilter === "En attente" ? 'font-semibold text-yellow-600 bg-yellow-50' : ''}`}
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
                                            className={`w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-colors ${commandeFilter === "En cours" ? 'font-semibold text-blue-600 bg-blue-50' : ''}`}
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
                                            className={`w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-colors ${commandeFilter === "Terminé" ? 'font-semibold text-green-600 bg-green-50' : ''}`}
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
                                            className={`w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-colors ${commandeFilter === "Bloqué" ? 'font-semibold text-red-600 bg-red-50' : ''}`}
                                        >
                                            Bloqué
                                        </button>
                                    </li>    
                                    <li>
                                        <button
                                            onClick={() => {
                                                setCommandeFilter("Livré");
                                                setShowFilterMenu(false);
                                            }}
                                            className={`w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-colors ${commandeFilter === "Livré" ? 'font-semibold text-purple-600 bg-purple-50' : ''}`}
                                        >
                                            Livré
                                        </button>
                                    </li>                                                                                              
                                </ul>
                            </div>
                        )}
                    </div>

                    <div className="relative">
                        <button 
                            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
                            className="w-full md:w-auto px-5 py-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center md:justify-start space-x-2 bg-white shadow-sm"
                        >
                            <i className="ri-sort-desc text-gray-600"></i>
                            <span className="text-gray-700 font-medium">
                                Date {sortOrder === "asc" ? "↑ Croissant" : "↓ Décroissant"}
                            </span>
                        </button>                           
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TableCommandes;