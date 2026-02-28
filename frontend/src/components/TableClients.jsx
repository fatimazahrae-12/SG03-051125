import { useState } from 'react';

function TableClients({ searchValue, onSearchChange, commandeFilter, setCommandeFilter, clientTypeFilter, setClientTypeFilter, selectedDate, setSelectedDate, dateSortOrder, setDateSortOrder }) {
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    return (
      
                <div className="p-6 border-b border-primary/10">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex-1">
                            <h3 className="text-xl font-semibold text-navy">
                            Liste Clients
                            </h3>
                        </div>
                        <div className="flex flex-col lg:flex-row gap-3 w-full sm:w-auto">
                            <div className="relative flex-1 max-w-md">
                                <input
                                type="text"
                                placeholder="Rechercher..."
                                value={searchValue}
                                onChange={(e) => onSearchChange(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-primary/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                                />
                                <div
                                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 flex items-center justify-center"
                                >
                                <i className="ri-search-line text-violet-deep ri-sm"></i>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                <div className="relative">
                                    <input
                                        type="date"
                                        value={selectedDate}
                                        onChange={(e) => setSelectedDate(e.target.value)}
                                        className="px-4 py-2 border border-primary/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 w-full sm:w-auto"
                                    />
                                </div>
                                <div className="relative">
                                    <button
                                        onClick={() => setDateSortOrder(dateSortOrder === 'asc' ? 'desc' : 'asc')}
                                        className="px-4 py-2 border border-primary/20 rounded-lg hover:bg-primary/5 transition-colors flex items-center space-x-2 bg-white min-w-[140px]"
                                    >
                                        <i className={`ri-calendar-line text-violet-deep ${dateSortOrder === 'desc' ? 'rotate-0' : 'rotate-180'}`}></i>
                                        <span className="text-violet-deep font-medium">Date</span>
                                        <i className={`ri-arrow-down-s-line text-violet-deep transition-transform duration-200 ${dateSortOrder === 'desc' ? 'rotate-0' : 'rotate-180'}`}></i>
                                    </button>
                                </div>
                                <div className="relative">
                                    <button
                                        onClick={() => setShowFilterMenu(!showFilterMenu)}
                                        className="px-4 py-2 border border-primary/20 rounded-lg hover:bg-primary/5 transition-colors flex items-center space-x-2 bg-white"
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
                                                setCommandeFilter("all");
                                                setShowFilterMenu(false);
                                                }}
                                                className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${commandeFilter === "all" ? 'font-semibold text-primary' : ''}`}
                                            >
                                                Tous (Commandes)
                                            </button>
                                            </li>
                                            <li>
                                            <button
                                                onClick={() => {
                                                setCommandeFilter("avec");
                                                setShowFilterMenu(false);
                                                }}
                                                className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${commandeFilter === "avec" ? 'font-semibold text-primary' : ''}`}
                                            >
                                                Avec commande
                                            </button>
                                            </li>
                                            <li>
                                            <button
                                                onClick={() => {
                                                setCommandeFilter("sans");
                                                setShowFilterMenu(false);
                                                }}
                                                className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${commandeFilter === "sans" ? 'font-semibold text-primary' : ''}`}
                                            >
                                                Sans commande
                                            </button>
                                            </li>
                                            <hr className="my-1" />
                                            <li>
                                            <button
                                                onClick={() => {
                                                setClientTypeFilter("all");
                                                setShowFilterMenu(false);
                                                }}
                                                className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${clientTypeFilter === "all" ? 'font-semibold text-primary' : ''}`}
                                            >
                                                Tous (Types)
                                            </button>
                                            </li>
                                            <li>
                                            <button
                                                onClick={() => {
                                                setClientTypeFilter("particulier");
                                                setShowFilterMenu(false);
                                                }}
                                                className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${clientTypeFilter === "particulier" ? 'font-semibold text-primary' : ''}`}
                                            >
                                                Particulier
                                            </button>
                                            </li>
                                            <li>
                                            <button
                                                onClick={() => {
                                                setClientTypeFilter("entreprise");
                                                setShowFilterMenu(false);
                                                }}
                                                className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${clientTypeFilter === "entreprise" ? 'font-semibold text-primary' : ''}`}
                                            >
                                                Entreprise
                                            </button>
                                            </li>
                                        </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

    );
}
export default TableClients;