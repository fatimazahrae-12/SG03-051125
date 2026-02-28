import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { authFetch } from "../utils/authFetch";
import { useAuth } from "../context/AuthContext";

const NewCommandeOptions = ({ onClose }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [mode, setMode] = useState(null); // 'services' | 'fromDevis'
  const [drafts, setDrafts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  useEffect(() => {
    if (mode === 'fromDevis') {
      setLoading(true);
      authFetch("http://localhost:5000/api/devis", { method: 'GET' }, logout)
        .then(res => {
          if (!res) return [];
          return res.json();
        })
        .then(data => {
          const draftsOnly = (data || []).filter(d => d.status === 'draft');
          setDrafts(draftsOnly.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)));
        })
        .catch((err) => setError(err.message || 'Erreur'))
        .finally(() => setLoading(false));
    }
  }, [mode, logout]);

  const handleUseServices = () => {
    onClose?.();
    navigate('/commande/étape-1?mode=services');
  };

  const handleSelectDevis = (devis) => {
    onClose?.();
    navigate(`/commande/étape-1?clientId=${devis.clientId}&quoteId=${devis._id}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black opacity-50" onClick={onClose}></div>

      <div className="relative bg-white rounded-lg w-full max-w-3xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold">Nouvelle Commande</h3>
          <button onClick={onClose} className="text-xl">✕</button>
        </div>

        <div className="p-6">
          {!mode && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button onClick={() => setMode('services')} className="p-6 bg-primary text-white rounded-lg text-left">
                <div className="font-bold">Créer par services</div>
                <div className="text-sm mt-1">Démarrer la création de commande en sélectionnant les services (flux existant).</div>
              </button>

              <button onClick={() => setMode('fromDevis')} className="p-6 border border-gray-200 rounded-lg text-left">
                <div className="font-bold">Créer à partir d'un devis</div>
                <div className="text-sm mt-1">Choisir un devis en brouillon et le convertir en commande.</div>
              </button>
            </div>
          )}

          {mode === 'services' && (
            <div className="space-y-4">
              <div>Vous allez lancer le flux de création par services.</div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setMode(null)} className="px-4 py-2 border rounded">Retour</button>
                <button onClick={handleUseServices} className="px-4 py-2 bg-primary text-white rounded">Commencer</button>
              </div>
            </div>
          )}

          {mode === 'fromDevis' && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="font-medium">Sélectionnez un devis (Brouillon)</div>
                <div>
                  <button onClick={() => setMode(null)} className="px-3 py-1 border rounded">Retour</button>
                </div>
              </div>

              {loading && <div>Chargement...</div>}
              {error && <div className="text-red-600">{error}</div>}

              {!loading && drafts.length === 0 && (
                <div className="p-6 bg-gray-50 border rounded">Aucun devis en brouillon trouvé.</div>
              )}

              {!loading && drafts.length > 0 && (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {drafts.map(d => (
                    <div key={d._id} className="border rounded p-3 flex items-center justify-between hover:bg-primary/5">
                      <div>
                        <div className="font-semibold">{d.idDevis} {d.clientName ? `— ${d.clientName}` : ''}</div>
                        <div className="text-sm text-gray-600">
                          {d.services?.length || 0} service(s) • {new Date(d.createdAt).toLocaleDateString('fr-FR')}
                        </div>
                        {d.clientEmail || d.clientPhone ? (
                          <div className="text-xs text-gray-500 mt-1">
                            {d.clientEmail ? `Email: ${d.clientEmail}` : ''} {d.clientPhone ? ` • Tel: ${d.clientPhone}` : ''}
                          </div>
                        ) : null}
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleSelectDevis(d)} className="px-3 py-2 bg-green-600 text-white rounded">Utiliser</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewCommandeOptions;
