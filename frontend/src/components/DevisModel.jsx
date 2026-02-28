import html2pdf from "html2pdf.js";
import { useEffect, useRef } from "react";
import html2canvas from "html2canvas";
import n2words from "n2words";
import logo from "../assets/facture-logo.png";
import filigrane from "../assets/filigraneLogo.png";

function DevisModel({
  onClose,
  autoGeneratePDF = false,
  services = [],
  client = {},
  idDevis = "0001",
  idCmd = "CMD-001",
  calculs = { TVA: 0, TVAM: 0, priceTTC: 0, remise: 0, remiseM: 0, frais: 0 },
  prixHT = 0,
}) {
  const hasGenerated = useRef(false);

  // Calculs dynamiques
  const totalHT =
    prixHT !== 0
      ? prixHT
      : services.reduce((sum, s) => sum + (s.price || 0) * (s.quantity || 1), 0);

  const TVA = calculs.TVA || 20; // Use calculs.TVA if available, otherwise default to 20%
  const TVAM = calculs.TVAM || (totalHT * TVA) / 100;
  const totalTTC = calculs.priceTTC || (totalHT + TVAM - (calculs.remiseM || 0) + (calculs.frais || 0));

  // Conversion du total TTC en lettres
  const partieEntiere = Math.floor(totalTTC);
  const partieDecimal = Math.round((totalTTC - partieEntiere) * 100);
  const totalEnLettre = `${n2words(partieEntiere, { lang: "fr" })} dirhams${
    partieDecimal > 0 ? ` et ${n2words(partieDecimal, { lang: "fr" })} centimes` : ""
  }`;

  // Fonction pour copier le devis comme image
  const handleCopy = async () => {
    const element = document.getElementById("devis-model");
    if (!element) return;

    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      canvas.toBlob(async (blob) => {
        if (!blob) return alert("Erreur de copie");
        const item = new ClipboardItem({ "image/png": blob });
        await navigator.clipboard.write([item]);

        const success = document.createElement("div");
        success.className = "fixed top-4 right-4 bg-blue-100 text-blue-800 px-6 py-3 rounded-lg shadow-lg z-50";
        success.innerText = `Devis copié ajouté avec succès`;
        document.body.appendChild(success);
        setTimeout(() => success.remove(), 3000);
      }, "image/png");
    } catch (err) {
      console.error("Erreur de copie :", err);
      alert("Copie non supportée par votre navigateur.");
    }
  };

  // Génération PDF automatique
  useEffect(() => {
    if (autoGeneratePDF && !hasGenerated.current) {
      hasGenerated.current = true;
      const element = document.getElementById("devis-model");
      if (!element) return;

      setTimeout(() => {
        const opt = {
          margin: 0,
          filename: `Devis-${idDevis}.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2 },
          jsPDF: { unit: "mm", format: [210, 297], orientation: "portrait" },
        };

        html2pdf()
          .set(opt)
          .from(element)
          .save()
          .then(() => {
            if (onClose) onClose();
          });
      }, 800);
    }
  }, [autoGeneratePDF, idDevis, onClose]);

    return (
    <div
      id="preview-modal"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${
        autoGeneratePDF ? 'hidden' : 'bg-black bg-opacity-50'
      }`}       
    >
      <div
        className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto"
      >
        <div
          className="px-6 py-3 border-b border-primary/10 flex items-center justify-between"
        >
          <h3 className="text-lg font-semibold text-navy">Aperçu du Devis</h3>
          <div className='flex items-center justify-end space-x-10'>
          <button
            onClick={handleCopy}
            className="bg-primary hover:bg-secondary text-white px-3 py-2 rounded-lg font-medium whitespace-nowrap transition-colors flex items-center space-x-2"
            title="Copier le devis"
          >
            <span>Copier</span>
            <i className="ri-file-copy-line"></i>
          </button>

          <button
            onClick={onClose}
            id="close-preview"
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-100 text-red-500 hover:bg-red-100 transition-colors"
          >
            <i className="ri-close-line"></i>
          </button>
          </div>

        </div>

        <div className="p-6">
          <div
            id="devis-model"
            className="invoice-preview p-20 mx-auto "
          style={{
            width: "210mm", // largeur A4
            height: "296mm", // hauteur A4
            backgroundColor: "white",
            position: "relative",
            overflow: "hidden",
            boxShadow: "0 0 10px rgba(0,0,0,0.15)"
          }}
          >
              {/* Watermark Logo */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <img 
                  src={filigrane} 
                  alt="VioletVision Watermark" 
                  className="w-9/12 opacity-5 object-contain"
                />
              </div>

              {/* Header */}
              <div className="flex justify-between items-start p-0 relative z-10">
                <div className="flex items-center space-x-4">
                  <img src={logo} alt="VioletVision Logo" className="h-16 w-auto" />
                </div>
                
                <div className="text-right">
                  <h1 className="text-sm text-violet-darker font-medium mb-2">DEVIS N° {idDevis}</h1>
                  <div className="text-sm text-black space-y-0 mt-5">
                    <p className="font-medium"><span className="font-medium">Date:</span> {new Date().toISOString().split("T")[0]}</p>
                    <p className="font-medium">{client.name || client.entreprise || "Client"}</p>
                    <p className="font-medium"><span className="font-medium">CommandeID :</span> {idCmd}</p>
                  </div>
                </div>
              </div>

              {/* Invoice Table */}
              <div className="p-0 relative z-10  mt-20">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b-2 border-black">
                      <th className="text-left py-2 px-2 font-bold text-black text-lg">Qté.</th>
                      <th className="text-left py-2 px-2 font-semibold text-black text-lg">Désignation</th>
                      <th className="text-right py-2 px-2 font-semibold text-black text-lg">Prix (DH HT)</th>
                    </tr>
                  </thead>
                  <tbody>

                    {services.map((service, index) => (
                    <tr key={index} className="border-b border-black">
                      <td className="py-4 px-2 text-black text-sm font-medium align-top">{service.quantity || 1}</td>
                      <td className="py-4 px-2 text-black text-sm align-top ">
                        <div>{service.name || "Service"}</div>
                        {service.subServices && service.subServices.length > 0 && (
                          <div className="mt-1 text-[0.7rem] text-gray-700">
                            {(service.subServices || []).map((sub, i) => {
                              const n = typeof sub === 'object' ? (sub.title || sub.name || sub.code || '') : sub;
                              return (
                                <span key={i} className="inline-block mr-2">• {n}</span>
                              );
                            })}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-2 text-right text-black text-sm font-medium align-top">{((service.price || 0) * (service.quantity || 1)).toFixed(2)} DH</td>
                    </tr>
                    ))}

                    <tr>
                      <td className="py-3 px-2 font-semibold text-violet-darker text-lg" colSpan={2}>Total Général :</td>
                      <td className="py-3 px-2 text-right font-semibold text-violet-darker text-sm">{totalHT.toFixed(2)} DH</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Bottom Section */}
              <div className=" absolute bottom-40 right-0 left-0 px-20">
              <div className="flex justify-between p-0  relative z-10">
                <div className="w-1/2">
                  <p className="text-sm text-black leading-relaxed">
                    Arrêté le présent devis à la somme de<br />
                    <span className="font-medium">{totalEnLettre}</span>
                  </p>
                </div>
                
                <div className="w-1/2">
                  <div className="space-y-2 text-right">
                    <div className="flex justify-between">
                      <span className="text-black font-medium text-sm">Prix total ( HT ) :</span>
                      <span className="text-black font-medium text-sm">{totalHT.toFixed(2)} DH</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-black font-medium text-sm">TVA {TVA}% :</span>
                      <span className="text-black font-medium text-sm">{TVAM.toFixed(2)} DH</span>
                    </div>
                    { (calculs.remiseM || 0) !== 0 && (
                      <div className="flex justify-between">
                        <span className="text-black font-medium text-sm">Remise {(calculs.remise || 0)}% :</span>
                        <span className="text-black font-medium text-sm">{((calculs.remiseM || 0)).toFixed(2)} DH</span>
                      </div>
                    )}
                    { (calculs.frais || 0) !== 0 && (
                      <div className="flex justify-between">
                        <span className="text-black font-medium text-sm">Frais Supplémentaires :</span>
                        <span className="text-black font-medium text-sm">{((calculs.frais || 0)).toFixed(2)} DH</span>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-black pt-2">
                      <span className="text-black font-bold text-sm">Total ( TTC ) :</span>
                      <span className="text-black font-bold text-sm">{totalTTC.toFixed(2)} DH</span>
                    </div>
                  </div>
                </div>
              </div>
              </div>

              {/* Footer */}
              <div className=" absolute bottom-4 right-0 left-0 px-20 ">
                  <div className="flex justify-between items-center text-[0.5rem] text-gray-600 font-bold border-t border-black py-1 z-10 space-x-3">
                  <span>ICE 003649343000048</span>
                  <span>RC 656881</span>
                  <span>IF 66184701</span>
                  <span>Tél: +212 700- 45 29 90| +212 520-10 54 30</span>
                  <span>E-mail: info@violetvision.ma</span>
                  <span>www.violetvision.ma</span>
                  </div>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DevisModel;
