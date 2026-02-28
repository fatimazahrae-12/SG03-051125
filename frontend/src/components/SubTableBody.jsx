function SubTableBody({ service, status, price, collaborateurs, onDelete }) {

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
            className="border-b border-gray-100 bg-gray-50 hover:bg-gray-100 transition-colors"
        >

            <td className="py-4 px-6">
            <span
                className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
            >
                {service}
            </span>
            </td>
            <td className="py-4 px-6">

            <div className="inline-block px-3 py-1.5 rounded-xl text-xs font-medium bg-green-100 text-green-800">
                {collaborateurs !== "-" &&
                collaborateurs.split(",").map((colab, index) => {
                    const [name, type] = colab.trim().split(" - ");

                    return (
                    <div key={index}>
                        {name}
                        {type && (
                        <span className="ml-1 text-purple-main font-semibold">({type})</span>
                        )}
                    </div>
                    );
                })}

                {collaborateurs === "-" && "-"}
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
            <div className="font-semibold text-gray-800">{price} DH</div>
            </td>

            <td className="py-4 px-6">
            <div className="flex items-center space-x-2">
                <button onClick={onDelete}
                className="w-10 h-10 flex items-center justify-center text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                title="Supprimer"
                >
                <i className="ri-delete-bin-line"></i>
                </button>
            </div>
            </td>
        </tr>
    );
}
export default SubTableBody;