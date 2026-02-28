import { useState } from "react";

function Assignation({ searchValue, onSearchChange, memberFilter, setMemberFilter }) {
    const [showFilterMenu, setShowFilterMenu] = useState(false);
    return (
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-navy">
            Collaborateurs Disponibles
            </h2>
            <div className="flex items-center space-x-3">
            <div className="relative">
                <input
                type="text"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Rechercher un collaborateur..."
                className="pl-10 pr-4 py-2 border border-primary/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 w-64"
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
                className="px-3 py-2 border border-primary/20 rounded-lg hover:bg-primary/5 transition-colors flex items-center space-x-2 bg-white"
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
                        setMemberFilter("all");
                        setShowFilterMenu(false);
                        }}
                        className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${memberFilter === "all" ? 'font-semibold text-primary' : ''}`}
                    >
                        Tous
                    </button>
                    </li>
                    <li>
                    <button
                        onClick={() => {
                        setMemberFilter("online");
                        setShowFilterMenu(false);
                        }}
                        className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${memberFilter === "online" ? 'font-semibold text-primary' : ''}`}
                    >
                        En ligne
                    </button>
                    </li>
                    <li>
                    <button
                        onClick={() => {
                        setMemberFilter("busy");
                        setShowFilterMenu(false);
                        }}
                        className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${memberFilter === "busy" ? 'font-semibold text-primary' : ''}`}
                    >
                        Occupé(e)
                    </button>
                    </li>
                    <li>
                    <button
                        onClick={() => {
                        setMemberFilter("offline");
                        setShowFilterMenu(false);
                        }}
                        className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${memberFilter === "offline" ? 'font-semibold text-primary' : ''}`}
                    >
                        Hors ligne
                    </button>
                    </li>                    
                </ul>
                </div>
            )}
            </div>
            </div>
        </div>
    );
}
export default Assignation;