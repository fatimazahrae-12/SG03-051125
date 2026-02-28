import React from 'react';

function Widget({ number, status, description, iconSrc, icon, background, bgColor = "from-purple-main to-purple-main", textColor = "text-gray-700" }) {
    const iconProp = iconSrc || icon;
    const bgStyle = background || bgColor;
    return (
        <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 transition-all duration-300 hover:scale-105 hover:shadow-2xl">
            <div className="flex items-center justify-between mb-4">
                <div className={`w-16 h-16 ${bgStyle.startsWith('from-') ? 'bg-gradient-to-br ' + bgStyle : bgStyle} rounded-2xl flex items-center justify-center text-xl shadow-lg`}> 
                    {iconProp ? (
                        typeof iconProp === 'string' && (iconProp.endsWith('.png') || iconProp.endsWith('.svg') || iconProp.startsWith('/')) ? (
                            <img 
                                src={iconProp} 
                                alt={status} 
                                className="w-8 h-8 object-contain"
                            />
                        ) : (
                            <i className={`${iconProp} text-xl`}></i>
                        )
                    ) : (
                        <i className="text-xl"></i>
                    )}
                </div>
                <span className={`text-4xl font-bold ${textColor}`}>{number}</span>
            </div>
            <h3 className="font-bold text-navy mb-2 text-base uppercase tracking-wide">{status}</h3>
            <p className="text-sm text-gray-600 opacity-90">{description}</p>
        </div>
    );
}

export default Widget;