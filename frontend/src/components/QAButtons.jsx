import React from 'react';

function QAButtons({ direction, icon, title, description }) {
    return (
        <button
            onClick={direction}
            className="w-full flex items-center space-x-4 p-4 rounded-2xl border border-gray-100 hover:bg-gradient-to-r hover:from-purple-50 hover:to-purple-50 transition-all duration-300 hover:shadow-md group"
        >   
            <div
                className="w-12 h-12 bg-gradient-to-br from-purple-main to-purple-main rounded-xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-200"
            >
                <i className={`${icon} text-white`}></i>
            </div>
            <div>
                <div className="font-semibold text-gray-800 group-hover:text-purple-main transition-colors">{title}</div>
                <div className="text-sm text-gray-600">
                    {description}
                </div>
            </div>
        </button>
    );
}

export default QAButtons;