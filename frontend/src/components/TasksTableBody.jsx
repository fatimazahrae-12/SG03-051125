import { useState, useEffect, useRef } from "react";

function TasksTableBody({
  idCommande,
  dateCommande,
  service,
  status,
  collegues = [],
  onStatusChange,
  canEdit = true,
  assignationId, // New prop for chat functionality
  serviceName,   // New prop for chat functionality
}) {
  // Debug logging for status changes
  const prevStatusRef = useRef(status);
  
  useEffect(() => {
    if (prevStatusRef.current !== status) {
      console.log(`Status changed for service ${service}:`, {
        from: prevStatusRef.current,
        to: status,
        service
      });
      prevStatusRef.current = status;
    }
  }, [status, service]);
  const [showEdit, setShowEdit] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowEdit(false);
      }
    }

    if (showEdit) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showEdit]);

  const statuses = ["En attente", "En cours", "Terminé", "Bloqué"];

  return (
    <tr className="border-b border-primary/5 hover:bg-primary/10 transition-colors">
      <td className="py-4 px-6">
        <div>
          <div className="font-medium text-navy">{idCommande}</div>
          <div className="text-sm text-violet-deep">{dateCommande}</div>
        </div>
      </td>
      <td className="py-4 px-6">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {service}
        </span>
      </td>
      <td className="py-4 px-6">
        <div className="inline-flex flex-col items-start px-3 py-1 rounded-lg text-xs font-medium bg-green-100 text-green-800 min-w-[120px]">
          {collegues && collegues.length > 0
            ? collegues.map((coll, index) => <span key={index}>{coll.name}</span>)
            : "---"}
        </div>
      </td>
      <td className="py-4 px-6">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
          {status}
        </span>
      </td>
      <td className="py-4 px-6 relative">
        <div className="flex items-center space-x-2">
          
          <button
            onClick={() => canEdit && setShowEdit(true)}
            disabled={!canEdit}
            className={`inline-flex items-center justify-center text-violet-deep hover:text-primary transition-colors ${!canEdit ? 'opacity-40 cursor-not-allowed' : ''}`}
            title={canEdit ? "Modifier le statut" : "Seul le membre peut modifier le statut"}
          >
            <i className="ri-edit-line"></i>
            <div className="text-xs ml-1">Editer Statut</div>
          </button>
        </div>

        {showEdit && canEdit && (
          <div
            ref={dropdownRef}
            className="absolute right-0 mt-2 w-48 bg-white border border-primary/10 rounded-lg shadow-lg z-50"
          >
            <ul className="py-1 text-sm text-navy">
              {statuses.map((s) => (
                <li key={s}>
                  <button
                    onClick={() => {
                      onStatusChange(s);
                      setShowEdit(false);
                    }}
                    className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${
                      status === s ? "font-semibold text-primary" : ""
                    }`}
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </td>
    </tr>
  );
}
export default TasksTableBody;
