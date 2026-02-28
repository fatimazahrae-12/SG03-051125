import { useState } from "react";

function Service({ id, name, description, price, category, quantity, onQuantityChange,onCustomPriceChange, customPrice }) {

  const [useCustomPrice, setUseCustomPrice] = useState(!!customPrice);

  const handleCustomPriceChange = (e) => {
    const newPrice = parseFloat(e.target.value);
    if (!isNaN(newPrice)) {
      onCustomPriceChange(id, newPrice);
    }
  };

  return (
    <div className={`service-card relative p-6 border-2 ${quantity > 0 ? 'border-primary bg-gradient-to-br from-primary/10 to-primary/5 shadow-lg shadow-primary/20' : 'border-primary/20 bg-white hover:border-primary/40'} rounded-xl cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-primary/10 transform hover:-translate-y-1`}>
      {/* Selection indicator */}
      {quantity > 0 && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
          <i className="ri-check-line text-white text-xs"></i>
        </div>
      )}

      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-bold text-lg text-navy mb-2">{name}</h3>
          <p className="text-sm text-violet-deep leading-relaxed">{description}</p>
        </div>

        <div className="text-right ml-4">
          {useCustomPrice ? (
            <div className="space-y-1">
              <input
                type="number"
                min="0"
                value={customPrice}
                onChange={handleCustomPriceChange}
                className="border-2 border-primary/30 rounded-lg px-3 py-2 w-24 text-right text-navy font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                placeholder="0"
              />
              <div className="text-xs text-violet-deep font-medium">Prix perso. (DH)</div>
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-2xl font-bold text-primary">{price}DH</div>
              <div className="text-xs text-violet-deep font-medium">par heure</div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <label className="text-sm text-navy flex items-center space-x-2 cursor-pointer group">
          <input
            type="checkbox"
            checked={useCustomPrice}
            onChange={() => setUseCustomPrice((prev) => {
              const newState = !prev;
              if (!newState) {
                onCustomPriceChange(id, null); // réinitialiser si décoché
              }
              return newState;
            })}
            className="w-4 h-4 text-primary border-2 border-primary/30 rounded focus:ring-primary/20 focus:ring-2"
          />
          <span className="group-hover:text-primary transition-colors">Prix personnalisé</span>
        </label>
      </div>

      <div className="flex items-center justify-between">
        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-indigo-100 to-indigo-200 text-indigo-800 border border-indigo-300">
          <i className="ri-price-tag-3-line mr-1"></i>
          {category}
        </span>
        <div className="flex items-center space-x-1 bg-gray-50 rounded-full p-1">
          <button
            className="quantity-btn w-10 h-10 flex items-center justify-center border border-primary/30 rounded-full text-primary hover:bg-primary hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => onQuantityChange(id, quantity - 1)}
            disabled={quantity === 0}
          >
            <i className="ri-subtract-line text-sm"></i>
          </button>
          <div className="quantity-display w-12 text-center font-bold text-navy bg-white rounded-full py-2 px-1 border-2 border-primary/20">
            {quantity}
          </div>
          <button
            className="quantity-btn w-10 h-10 flex items-center justify-center border border-primary/30 rounded-full text-primary hover:bg-primary hover:text-white transition-all duration-200"
            onClick={() => onQuantityChange(id, quantity + 1)}
          >
            <i className="ri-add-line text-sm"></i>
          </button>
        </div>
      </div>
    </div>
  );
}
export default Service;
