import { useState, useEffect } from 'react';

function CalculTaxe({ prixHT, onChange, isFactureExist = false, calculs }) {
  /* const [vatRate, setVatRate] = useState(0);
  const [discountRate, setDiscountRate] = useState(0);
  const [additionalFees, setAdditionalFees] = useState(0); */

  const [vatRate, setVatRate] = useState(20); // Fixed VAT rate of 20%
  const [discountRate, setDiscountRate] = useState(
    calculs.remise ? calculs.remise : 0
  );
  const [additionalFees, setAdditionalFees] = useState(
    calculs.frais ? calculs.frais : 0
  );


  // Calculs dynamiques
  const discountAmount = (prixHT * discountRate) / 100;
  const subtotalAfterDiscount = prixHT - discountAmount;
  const vatAmount = (subtotalAfterDiscount * vatRate) / 100;
  const totalTTC = subtotalAfterDiscount + vatAmount + Number(additionalFees);
  
  useEffect(() => {
    if (isFactureExist && calculs) {
      setVatRate(20); // Always use 20% VAT
      setDiscountRate(calculs.remise);
      setAdditionalFees(calculs.frais);
    }
  }, [calculs, isFactureExist]);


  useEffect(() => {
    if (onChange && !isFactureExist) {
      onChange({
        TVA: vatRate,
        TVAM: vatAmount,
        remise: discountRate,
        remiseM: discountAmount,
        frais: additionalFees,
        priceTTC: totalTTC
      });
    }
  }, [totalTTC, onChange, isFactureExist]);


  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-primary/10">
      <h3 className="text-lg font-semibold text-navy mb-4">Calculs et Taxes</h3>

      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-violet-deep mb-2">
              Taux de TVA (%)
            </label>
            <div className="w-full px-4 py-3 border border-primary/20 rounded-lg text-sm bg-gray-50 text-gray-700 font-medium">
              20%
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-violet-deep mb-2">
              Remise (%)
            </label>
            <input
              type="number"
              value={discountRate}
              onChange={(e) => setDiscountRate(Number(e.target.value))}
              min="0"
              max="100"
              step="0.5"
              disabled={isFactureExist}
              className="w-full px-4 py-3 border border-primary/20 rounded-lg text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-violet-deep mb-2">
            Frais supplémentaires
          </label>
          <input
            type="number"
            value={additionalFees}
            onChange={(e) => setAdditionalFees(Number(e.target.value))}
            step="0.5"
            disabled={isFactureExist}
            className="w-full px-4 py-3 border border-primary/20 rounded-lg text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
        </div>

        <div className="border-t border-primary/10 pt-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-violet-deep">Sous-total :</span>
              <span className="font-medium text-navy">DH {prixHT.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-violet-deep">Remise ({discountRate}%) :</span>
              <span className="font-medium text-navy">DH {discountAmount.toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-violet-deep">Frais supplémentaires :</span>
              <span className="font-medium text-navy">DH {Number(additionalFees).toFixed(2)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-violet-deep">TVA ({vatRate}%) :</span>
              <span className="font-medium text-navy">DH {vatAmount.toFixed(2)}</span>
            </div>

            <div className="flex justify-between text-lg font-semibold border-t border-primary/10 pt-2">
              <span className="text-navy">Total TTC :</span>
              <span className="text-primary">DH {totalTTC.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CalculTaxe;