import React from 'react';

function ESIndividual({ icon, name, job, status }) {
    const statusIcon = (status) => {
        switch (status) {
            case 'En ligne':
                return "w-3 h-3 bg-green-500 rounded-full shadow-sm";
            case 'Occupé':
                return "w-3 h-3 bg-yellow-500 rounded-full shadow-sm";
            case 'Hors ligne':
                return "w-3 h-3 bg-red-500 rounded-full shadow-sm";
            default:
                return "w-3 h-3 bg-gray-400 rounded-full shadow-sm";
        }
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'En ligne':
                return "text-green-600";
            case 'Occupé':
                return "text-yellow-600";
            case 'Hors ligne':
                return "text-red-600";
            default:
                return "text-gray-500";
        }
    }

    return (
        <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors duration-200">
            <div className="flex items-center space-x-3">
                <div
                    className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center shadow-md"
                >
                    <span className="text-white font-semibold">{icon}</span>
                </div>
                <div>
                    <div className="font-semibold text-gray-800">{name}</div>
                    <div className="text-sm text-gray-600">{job}</div>
                </div>
            </div>
            <div className="flex items-center space-x-2">
                <div className={statusIcon(status)}></div>
                <span className={`text-sm font-medium ${getStatusColor(status)}`}>{status}</span>
            </div>
        </div>
    );
}

export default ESIndividual;