function StaticMembre({ icon, name, job, status, type, isSelected, onSelect, assignedServices = [], totalServices = 0 }) {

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
        <button className={`team-member relative rounded-xl p-6 shadow-lg border-2 transition-all duration-300 transform hover:scale-[1.02] ${
            isSelected
                ? 'border-primary bg-gradient-to-br from-primary/10 to-primary/5 shadow-primary/20'
                : 'border-primary/20 bg-white hover:border-primary/30 hover:shadow-xl'
        } cursor-pointer overflow-hidden`}
            onClick={onSelect}
        >
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-primary/5 to-secondary/5 rounded-full -translate-y-10 translate-x-10"></div>

            <div className="relative z-10">
                {/* Header with avatar and basic info */}
                <div className="flex items-center space-x-4 mb-4">
                    <div className="relative">
                        <div className="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                            {icon}
                        </div>
                        {/* Assignment indicator */}
                        {assignedServices.length > 0 && (
                            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                <span className="text-white text-xs font-bold">{assignedServices.length}</span>
                            </div>
                        )}
                    </div>
                    <div className="flex-1 text-left">
                        <div className="text-navy font-bold text-lg">{name}</div>
                        <div className="text-sm text-violet-deep font-medium">{job}</div>
                    </div>
                </div>

                {/* Status and type */}
                <div className="flex items-center justify-between mb-3">
                    <span className={`flex items-center ${statusText(status)} text-sm font-medium`}>
                        <div className={statusIcon(status)}></div>
                        {status}
                    </span>
                    <div className="text-violet-deep font-medium text-sm bg-violet-deep/10 px-2 py-1 rounded-full">
                        {type}
                    </div>
                </div>

                {/* Services assignment section */}
                <div className="border-t border-primary/10 pt-3">
                    {totalServices > 0 ? (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-violet-deep font-medium">Services assignés</span>
                                <span className="font-bold text-primary">
                                    {assignedServices.length} service(s)
                                </span>
                            </div>

                            {assignedServices.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                    {assignedServices.slice(0, 3).map((service, idx) => (
                                        <span
                                            key={idx}
                                            className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20"
                                            title={service.name || 'Service'}
                                        >
                                            {(service.name || 'Service').length > 15 ? `${(service.name || 'Service').substring(0, 15)}...` : (service.name || 'Service')}
                                        </span>
                                    ))}
                                    {assignedServices.length > 3 && (
                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                            +{assignedServices.length - 3}
                                        </span>
                                    )}
                                </div>
                            )}

                            {/* Progress bar */}
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                    className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${totalServices > 0 ? (assignedServices.length / totalServices) * 100 : 0}%` }}
                                ></div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center text-violet-deep/60 text-sm py-2">
                            Aucun service disponible
                        </div>
                    )}
                </div>
            </div>
        </button>
    );
}
export default StaticMembre;