function Membre({icon, name, job, type, onDelete, onEdit, onViewTasks, taskCount}) {
    const statusIcon = (status) =>{
        switch (status) {
            case 'En ligne':
                return "w-2 h-2 bg-green-500 rounded-full mr-2";
            case 'Occupé(e)':
                return "w-2 h-2 bg-yellow-500 rounded-full mr-2";
            case 'Hors ligne':
                return "w-2 h-2 bg-red-500 rounded-full mr-2";
            default:
                return "w-2 h-2 bg-gray-400 rounded-full mr-2";
        }
    }
    const statusText = (status) =>{
        switch (status) {
            case 'En ligne':
                return "text-green-600";
            case 'Occupé(e)':
                return "text-yellow-500";
            case 'Hors ligne':
                return "text-red-500";
            default:
                return "text-gray-400";
        }
    }
    return (
        <div className="team-member bg-white rounded-lg p-6 shadow-sm border border-primary/10" >
            <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-bold">{icon}</div>
                <div>
                <div className="text-navy font-medium">{name}</div>
                <div className="text-sm text-violet-deep">{job}</div>
                </div>
            </div>
            <div className="flex items-center justify-between">
               

                <div className="text-violet-deep" >{type}</div>

                <div className="space-x-2">
                {onViewTasks && (
                    <button className="text-blue-500 hover:text-blue-700" onClick={onViewTasks} title="Voir les tâches">
                        <i className="ri-task-line"></i>
                        {taskCount !== undefined && taskCount > 0 && (
                            <span className="ml-1 text-xs bg-blue-100 text-blue-800 rounded-full px-1.5 py-0.5">
                                {taskCount}
                            </span>
                        )}
                    </button>
                )}
                <button className="text-violet-deep hover:text-primary" onClick={onEdit}>
                    <i className="ri-edit-line"></i>
                </button>
                <button className="text-red-500 hover:text-red-700" onClick={onDelete}>
                    <i className="ri-delete-bin-line"></i>
                </button>
                </div>
            </div>
        </div>        
    );
}
export default Membre;