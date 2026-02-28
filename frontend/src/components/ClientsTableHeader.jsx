import ClientsTableBody from "./ClientsTableBody";

function ClientsTableHeader() {
    return (

                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                    <tr>
                      <th className="text-left py-4 px-6 font-bold text-gray-700 text-sm uppercase tracking-wide">
                        Client
                      </th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700 text-sm uppercase tracking-wide">
                        Contact
                      </th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700 text-sm uppercase tracking-wide">
                        Dernière Commande
                      </th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700 text-sm uppercase tracking-wide">
                        Total Dépensé
                      </th>
                      <th className="text-left py-4 px-6 font-bold text-gray-700 text-sm uppercase tracking-wide">
                        Actions
                      </th>
                    </tr>
                </thead>

    );
}

export default ClientsTableHeader;