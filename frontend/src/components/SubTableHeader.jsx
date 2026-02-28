function SubTableHeader() {
    return (
        <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
            <th
            className="text-left py-4 px-6 font-bold text-gray-700 text-sm uppercase tracking-wide"
            >
            Service
            </th>
            <th
            className="text-left py-4 px-6 font-bold text-gray-700 text-sm uppercase tracking-wide"
            >
            Collaborateur
            </th>
                 
            <th
            className="text-left py-4 px-6 font-bold text-gray-700 text-sm uppercase tracking-wide"
            >
            Statut
            </th>

            <th
            className="text-left py-4 px-6 font-bold text-gray-700 text-sm uppercase tracking-wide"
            >
            Montant
            </th>                      
            <th
            className="text-left py-4 px-6 font-bold text-gray-700 text-sm uppercase tracking-wide"
            >
            Actions
            </th>
        </tr>       
    );
}
export default SubTableHeader;