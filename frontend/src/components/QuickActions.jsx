import QAButtons from "./QAButtons";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import NewCommandeOptions from "./NewCommandeOptions";

function QuickActions() {
    const navigate = useNavigate();
    const [showNewCommande, setShowNewCommande] = useState(false);
  return (
        <div
            className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 transition-all duration-300 hover:shadow-2xl"
        >
            <h3 className="text-xl font-bold text-navy mb-5 pb-2 border-b border-gray-100">
                Actions Rapides
            </h3>
            <div className="space-y-4">
                <QAButtons
                    direction={() => setShowNewCommande(true)}
                    icon="ri-add-line text-primary"
                    title="Nouvelle Commande"
                    description="Enregistrer une commande"
                />
                <QAButtons
                    direction={()=>navigate("/facture")}
                    icon="ri-file-text-line text-secondary"
                    title="Générer Facture"
                    description="Facturation automatique"
                />
                <QAButtons
                    direction={()=>navigate("/equipe")}
                    icon="ri-user-add-line text-purple-600"
                    title="Nouveau Admin/Membre"
                    description="Ajouter un nouveau membre ou admin"
                />                
            </div>

            {showNewCommande && (
                <NewCommandeOptions onClose={() => setShowNewCommande(false)} />
            )}
        </div>
  );
}

export default QuickActions;