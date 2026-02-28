function ClientsTableBody({icon, name, entreprise, clientType, email, phoneNumber, adresse,dateLastCom, idLastCom, totalPrice, totalCom, onDelete, onEdit}) {
    return (
            <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
            <td className="py-4 px-6">
                <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-main to-purple-main rounded-full flex items-center justify-center shadow-md">
                    <span className="text-white font-semibold">{icon}</span>
                </div>
                <div>
                    <div className="font-semibold text-gray-800">
                        {clientType === 'company' ? (entreprise || 'Unknown Company') : (name || 'Unknown Client')}
                    </div>
                    <div className="text-sm text-gray-600">
                        {clientType === 'company' ? 'Entreprise' : 'Particulier'}
                    </div>
                </div>
                </div>
            </td>
            <td className="py-4 px-6">
                <div>
                <div className="font-medium text-gray-800">
                    {email || 'Non renseigné'}
                </div>
                <div className="text-sm text-gray-600">
                    {phoneNumber || 'Non renseigné'}
                </div>
                </div>
            </td>
            {/* {adresse ? 
            <td className="py-4 px-6">
                <div>
                    <div className="font-medium text-navy">
                        {adresse}
                    </div>
                </div>
            </td>
            :
            <td className="py-4 px-6">
                <div>
                    <div className="font-medium text-navy">
                        Non précisé
                    </div>
                </div>
            </td>
            } */}
            <td className="py-4 px-6">
                <div>
                <div className="font-medium text-gray-800">{dateLastCom}</div>
                <div className="text-sm text-gray-600">
                    {idLastCom}
                </div>
                </div>
            </td>
            <td className="py-4 px-6">
                <div className="font-semibold text-gray-800">{totalPrice}</div>
                <div className="text-sm text-gray-600">{totalCom}</div>
            </td>
            <td className="py-4 px-6">
                <div className="flex items-center space-x-2">
                <button onClick={onEdit} className="w-10 h-10 flex items-center justify-center bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md">
                    <i className="ri-edit-line"></i>
                </button>
                <button onClick={onDelete} className="w-10 h-10 flex items-center justify-center bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all shadow-md">
                    <i className="ri-delete-bin-line"></i>
                </button>
                </div>
            </td>
            </tr>
    );
}
export default ClientsTableBody;