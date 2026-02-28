import { useState, useEffect } from "react";
import { formatDate } from '../utils';


function FactureSettings({
  isFactureExist = false,
  initialValues ,
  onChange,
  generatePDF,
  onToggleGeneratePDF
}) {

  const [nextId, setNextId] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/nextid/facture")
      .then((res) => res.json())
      .then((data) => {
        setNextId(data.factureId);
      })
      .catch((err) => {
        console.error("Erreur en récupérant l'ID de facture", err);
      });
  }, [isFactureExist]);


  // Valeurs initiales selon le cas
  /* const [numero, setNumero] = useState(
    //isFactureExist ? initialValues.id : generateInvoiceNumber()
    isFactureExist ? initialValues.id : factureId
  );
  const [dateEmission, setDateEmission] = useState(
    isFactureExist ? initialValues.dateEmission : new Date().toISOString().split("T")[0]
  );
  const [dateEcheance, setDateEcheance] = useState(
    isFactureExist ? initialValues.dateEcheance : ""
  );
  const [notes, setNotes] = useState(
    isFactureExist ? initialValues.notes : ""
  ); */

    const [numero, setNumero] = useState("");
    const [dateEmission, setDateEmission] = useState(new Date().toISOString().split("T")[0]);
    const [dateEcheance, setDateEcheance] = useState("");
    const [notes, setNotes] = useState("");
  
  useEffect(() => {
    if(!isFactureExist && nextId){
      const datePart = formatDate(new Date());
      const paddedOrder = String(nextId).padStart(3, "0");
      const factureId = `FAC-${paddedOrder}-${datePart}`;
  
      setNumero(factureId);
    }
  },[nextId,isFactureExist]);

  useEffect(() => {
    if (isFactureExist && initialValues) {
      setNumero(initialValues.id);
      setDateEmission(initialValues.dateEmission);
      setDateEcheance(initialValues.dateEcheance);
      setNotes(initialValues.notes);
    }
  }, [initialValues, isFactureExist]);


  useEffect(() => {
    if (onChange  ) {
      onChange({
        id: numero,
        dateEmission,
        dateEcheance,
        notes
      });
    }
  }, [numero, dateEmission, dateEcheance, notes, onChange, isFactureExist]);

  const inputStyle = `w-full px-4 py-3 border border-primary/20 rounded-lg text-sm ${
    isFactureExist ? "bg-gray-100 cursor-not-allowed" : ""
  }`;

  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-primary/10">
      <h3 className="text-lg font-semibold text-navy mb-4">
        Paramètres de Facture
      </h3>

      <div className="space-y-4">

        <div className="flex items-center justify-between mt-6">
          <label className="text-sm font-medium text-violet-deep">
            📄 Générer automatiquement un PDF
          </label>
          <button
            type="button"
            onClick={() => onToggleGeneratePDF(!generatePDF)}
            disabled={isFactureExist}
            className={`
              relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 
              ${generatePDF ? 'bg-violet-600' : 'bg-gray-300'} 
              ${isFactureExist ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 
                ${generatePDF ? 'translate-x-6' : 'translate-x-1'}`}
            />
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium text-violet-deep mb-2">
            Numéro de facture
          </label>
          <input
            type="text"
            id="invoice-number"
            value={numero}
            readOnly
            className="w-full px-4 py-3 bg-gray-100 border border-primary/20 rounded-lg text-sm cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-violet-deep mb-2">
            Date d'émission
          </label>
          <input
            type="date"
            id="invoice-date"
            value={dateEmission}
            onChange={(e) => setDateEmission(e.target.value)}
            disabled={isFactureExist}
            className={inputStyle}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-violet-deep mb-2">
            Date d'échéance
          </label>
          <input
            type="date"
            id="due-date"
            value={dateEcheance}
            onChange={(e) => setDateEcheance(e.target.value)}
            disabled={isFactureExist}
            className={inputStyle}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-violet-deep mb-2">
            Notes
          </label>
          <textarea
            id="invoice-notes"
            rows="3"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={isFactureExist}
            placeholder="Notes additionnelles..."
            className={`${inputStyle} resize-none`}
          />
        </div>
      </div>
    </div>
  );
}

export default FactureSettings;