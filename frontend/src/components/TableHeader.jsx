import { useState } from "react";

function TableHeader() {
  const [selectedCol, setSelectedCol] = useState("client"); 
  const [menuOpen, setMenuOpen] = useState(false);

  const columns = [
    { key: "client", label: "Client" },
    { key: "statut", label: "Statut" },
    { key: "montant", label: "Montant Total" },
    { key: "actions", label: "Actions" },
  ];

  return (
    <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
      <tr>
      
        <th className="text-left py-5 px-6 font-bold text-gray-700 text-base uppercase tracking-wide">
          Commande
        </th>

        {columns.map((col) => (
          <th
            key={col.key}
            className={`text-left py-5 px-6 font-bold text-gray-700 text-base uppercase tracking-wide 
              ${selectedCol === col.key ? "" : "hidden sm:table-cell"}
            `}
          >
            <div className="sm:hidden relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                {columns.find((c) => c.key === selectedCol)?.label}
                <i
                  className={`ri-arrow-down-s-line text-gray-600 transition-transform ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                ></i>
              </button>

              {menuOpen && (
                <ul className="absolute left-0 mt-2 bg-white border border-gray-200 rounded-xl shadow-2xl z-10 w-48">
                  {columns.map((c) => (
                    <li key={c.key}>
                      <button
                        onClick={() => {
                          setSelectedCol(c.key);
                          setMenuOpen(false);
                        }}
                        className={`block w-full text-left px-4 py-3 hover:bg-gray-50 rounded-lg transition-colors ${
                          selectedCol === c.key
                            ? "font-bold text-primary bg-primary/10"
                            : "text-gray-700"
                        }`}
                      >
                        {c.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

          
            <span className="hidden sm:inline">{col.label}</span>
          </th>
        ))}
      </tr>
    </thead>
  );
}

export default TableHeader;