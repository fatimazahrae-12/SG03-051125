import { displayClientName } from "../utils/displayClientName";

function TableBody({idCommande, dateCommande, clientName, clientCompany, clientType, status, priceToTal, onDelete, onToggle, isExpanded, onEdit, onEditOrder, onGenerateInvoice, onPreview }) {

    // Function to determine status badge color
    const getStatusClass = (status) => {
        if (status.includes("En attente") || status.includes("En Attente")) {
            return "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800";
        } else if (status.includes("En cours")) {
            return "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800";
        } else if (status.includes("Terminé")) {
            return "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-green-100 text-green-800";
        } else if (status.includes("Bloqué")) {
            return "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-red-100 text-red-800";
        } else if (status.includes("Livré")) {
            return "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-purple-50 text-purple-dark";
        } else {
            return "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800";
        }
    };

    return (

        <tr
            className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
        >
            <td className="py-4 px-6">
            <div>
                <div className="font-bold text-gray-800">{idCommande}</div>
                <div className="text-sm text-gray-600">
                {dateCommande}
                </div>
            </div>
            </td>
            <td className="py-4 px-6">
            <div>
                <div className="font-semibold text-gray-800">{displayClientName(clientName, clientCompany)}</div>
            </div>
            </td>
         
            <td className="py-4 px-6">
            <span
                className={getStatusClass(status)}
            >
                {status}
            </span>
            </td>

            <td className="py-4 px-6">
            <div className="font-semibold text-gray-800">{priceToTal} DH</div>
            </td>

            <td className="py-4 px-6">
            <div className="flex items-center space-x-2">
                <button onClick={onDelete}
                className="w-10 h-10 flex items-center justify-center text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                title="Supprimer"
                >
                <i className="ri-delete-bin-line"></i>
                </button>
                <button
                    onClick={onEdit}
                    disabled={status !== "✅ Terminé"}
                    className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${
                        status === "✅ Terminé"
                            ? "text-green-500 hover:text-green-700 hover:bg-green-50"
                            : "text-gray-400 cursor-not-allowed"
                    }`}
                    title="Marquer comme livré"
                >
                    <i className="ri-check-line ri-xl"></i>
                </button>

                <button
                    onClick={onGenerateInvoice}
                    title="Générer la facture"
                    className="w-10 h-10 flex items-center justify-center text-green-500 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors"
                >
                    <i className="ri-file-text-line"></i>
                </button>

                <button
                    onClick={onPreview}
                    title="Aperçu"
                    className="w-10 h-10 flex items-center justify-center text-purple-main hover:text-purple-dark hover:bg-purple-50 rounded-lg transition-colors"
                >
                    <i className="ri-eye-line"></i>
                </button>

                <button
                    onClick={onToggle}
                    className="w-10 h-10 flex items-center justify-center text-gray-700 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors"
                >
                    <i className={isExpanded ? "ri-arrow-down-s-line" : "ri-arrow-right-s-line"}></i>
                </button>

            </div>
            </td>
        </tr>
    );
}
export default TableBody;