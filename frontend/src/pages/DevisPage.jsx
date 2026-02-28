import React, { useEffect, useState } from "react";
import Header from "../components/Header.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { authFetch } from "../utils/authFetch";
import PrepareDevisFlow from "../components/PrepareDevisFlow.jsx";
import DevisModel from "../components/DevisModel.jsx";
import { displayClientName } from "../utils/displayClientName";
import HeroSlider from "../components/HeroSlider.jsx";
import SuccessModal from "../components/SuccessModal.jsx";
import ConfirmationModal from "../components/Confirmation.jsx";

export default function DevisPage() {
  const { logout } = useAuth();
  const [devis, setDevis] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPrepare, setShowPrepare] = useState(false);
  const [previewDevis, setPreviewDevis] = useState(null);
  const [editingQuote, setEditingQuote] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Tous");
  const [selectedDate, setSelectedDate] = useState("");
  const [sortOrder, setSortOrder] = useState("desc");
const [showFilterMenu, setShowFilterMenu] = useState(false);
const [deleteTargetId, setDeleteTargetId] = useState(null);
const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
useEffect(() => {
  if (showDeleteSuccess) {
    const t = setTimeout(() => setShowDeleteSuccess(false), 2000);
    return () => clearTimeout(t);
  }
}, [showDeleteSuccess]);

  useEffect(() => {
    setLoading(true);
    authFetch("http://localhost:5000/api/devis", {}, logout)
      .then((res) => {
        if (!res) return [];
        return res.json();
      })
      .then((data) => {
        console.log("Fetched devis:", data);
        const list = Array.isArray(data)
          ? data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          : [];
        setDevis(list);
        setError("");
      })
      .catch((err) => {
        setError(err.message || "Erreur de chargement des devis");
        setDevis([]);
      })
      .finally(() => setLoading(false));
  }, [logout]);

  const statusLabel = (s) => {
    if (s === "draft") return "Brouillon";
    if (s === "accepted") return "Validé";
    if (s === "sent") return "Envoyé";
    if (s === "rejected") return "Rejeté";
    return s || "Brouillon";
  };

  const filteredDevis = devis.filter((d) => {
    if (search && search.trim() !== "") {
      const searchTerm = search.toLowerCase();
      const matchesSearch =
        (d.idDevis && d.idDevis.toLowerCase().includes(searchTerm)) ||
        (d.idCmd && d.idCmd.toLowerCase().includes(searchTerm)) ||
        (d.clientName && d.clientName.toLowerCase().includes(searchTerm)) ||
        (d.status && statusLabel(d.status).toLowerCase().includes(searchTerm)) ||
        (d.createdAt &&
          new Date(d.createdAt)
            .toLocaleDateString("fr-FR")
            .toLowerCase()
            .includes(searchTerm)) ||
        (d.totalTTC && d.totalTTC.toString().includes(searchTerm));

      if (!matchesSearch) return false;
    }

    if (statusFilter !== "Tous") {
      const currentStatus = d.status || "draft";
      if (statusFilter === "Validé" && currentStatus !== "accepted")
        return false;
      if (statusFilter === "Brouillon" && currentStatus !== "draft")
        return false;
    }

    if (selectedDate && d.createdAt) {
      const devisDate = new Date(d.createdAt).toISOString().split("T")[0];
      if (devisDate !== selectedDate) return false;
    }

    return true;
  });

  const sortedDevis = filteredDevis.sort((a, b) => {
    const dateA = new Date(a.createdAt);
    const dateB = new Date(b.createdAt);
    return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
  });

  const requestDelete = (id) => {
  setDeleteTargetId(id);
  setShowDeleteConfirm(true);
};

const handleDelete = async () => {
  if (!deleteTargetId) return;
  try {
    const res = await authFetch(
      `http://localhost:5000/api/devis/${deleteTargetId}`,
      { method: "DELETE" },
      logout
    );
    if (!res || !res.ok) return;
    setDevis((prev) => prev.filter((d) => (d._id || d.id) !== deleteTargetId));
    setShowDeleteConfirm(false);
    setShowDeleteSuccess(true);
    setDeleteTargetId(null);
  } catch {
    setError("Erreur lors de la suppression du devis");
  }
};

  const startEdit = (d) => {
    setEditingQuote(d);
    setShowPrepare(true);
  };

  const openPDF = (d) => {
    setPreviewDevis(d);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onglet="Devis" icon="📄">
        <div className="p-6 w-full mx-auto">
          <HeroSlider
            slides={[
              { title: "Gestion des Devis", subtitle: "Créez, suivez et gérez vos devis rapidement." },
              { title: "Modèles Personnalisés", subtitle: "Utilisez des modèles pour accélérer la création." },
              { title: "Historique & PDF", subtitle: "Générez des PDF et conservez un historique complet." }
            ]}
            ctaButtons={[
              { text: "Créer un devis", icon: "ri-add-box-line", onClick: () => setShowPrepare(true) }
            ]}
          />

          <div className="mb-2"></div>

          {/* Search and Filters */}
          <div className="p-4 md:p-6 border-b border-primary/10 mb-6 bg-gradient-to-r from-gray-50 to-gray-100 mb-6 rounded-t-2xl">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <h3 className="text-xl font-semibold text-navy">Liste Devis</h3>

              <div className="flex flex-col md:flex-row gap-3">
                {/* Search input */}
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Rechercher..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full md:w-auto pl-10 pr-4 py-2 border border-primary/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 flex items-center justify-center">
                    <i className="ri-search-line text-violet-deep ri-sm"></i>
                  </div>
                </div>

                {/* Date filter */}
                <div className="relative">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full md:w-auto pl-10 pr-4 py-2 border border-primary/20 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 flex items-center justify-center">
                    <i className="ri-calendar-line text-violet-deep ri-sm"></i>
                  </div>
                </div>

                {/* Status filter */}
                <div className="relative">
                  <button
                    onClick={() => setShowFilterMenu(!showFilterMenu)}
                    className="w-full md:w-auto px-4 py-3 border border-primary/20 rounded-lg hover:bg-primary/10 transition-colors flex items-center justify-center md:justify-start space-x-2 bg-white"
                  >
                    <i className="ri-filter-line text-violet-deep"></i>
                    <span className="text-violet-deep font-medium">Filtres</span>
                    <i
                      className={`ri-arrow-down-s-line text-violet-deep transition-transform duration-200 ${
                        showFilterMenu ? "rotate-180" : ""
                      }`}
                    ></i>
                  </button>

                  {showFilterMenu && (
                    <div className="absolute right-0 mt-2 w-full md:w-48 bg-white border border-primary/10 rounded-lg shadow-lg z-10">
                      <ul className="py-1 text-sm text-navy">
                        {["Tous", "Validé", "Brouillon"].map((status) => (
                          <li key={status}>
                            <button
                              onClick={() => {
                                setStatusFilter(status);
                                setShowFilterMenu(false);
                              }}
                              className={`w-full text-left px-4 py-2 hover:bg-primary/10 ${
                                statusFilter === status
                                  ? "font-semibold text-primary"
                                  : ""
                              }`}
                            >
                              {status}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Sort button */}
                <div className="relative">
                  <button
                    onClick={() =>
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                    }
                    className="w-full md:w-auto px-4 py-3 border border-primary/20 rounded-lg hover:bg-primary/10 transition-colors flex items-center justify-center md:justify-start space-x-2 bg-white"
                  >
                    <i className="ri-sort-desc text-violet-deep"></i>
                    <span className="text-violet-deep font-medium">
                      Date {sortOrder === "asc" ? "↑" : "↓"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="mb-3 text-xs text-gray-500">Devis chargés: {devis.length}</div>

          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {loading ? (
            <div className="text-gray-600">Chargement...</div>
          ) : sortedDevis.length === 0 ? (
            <div className="text-gray-600">Aucun devis trouvé</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedDevis.map((d, i) => (
                <div
                  key={d._id || i}
                  className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-blue-700 font-semibold">
                      {d.idDevis || "-"}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium rounded-full px-2 py-1 ${statusLabel(d.status) === "Validé" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{statusLabel(d.status)}</span>
                      <div className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                        {d.createdAt ? new Date(d.createdAt).toLocaleDateString("fr-FR") : "-"}
                      </div>
                    </div>
                  </div>

                  <div className="mt-1 text-sm text-gray-700">
                    Client: {displayClientName(d.clientName, d.clientCompany)}
                  </div>

                  <div className="mt-2 text-emerald-600 font-bold text-2xl">
                    {typeof d.totalTTC === "number" ? d.totalTTC.toFixed(2) : "-"} DH
                  </div>

                  {Array.isArray(d.services) && d.services.length > 0 && (
                    <div className="mt-3 border-t pt-3">
                      <div className="text-sm font-semibold text-navy mb-2">
                        Services ({d.services.length})
                      </div>
                      <div className="space-y-1 max-h-24 overflow-y-auto text-sm text-gray-700">
                        {d.services.map((s, si) => (
                          <div key={si} className="flex justify-between">
                            <span>{s.name} × {s.quantity}</span>
                            <span className="font-medium text-navy">{((s.price || 0) * (s.quantity || 1)).toFixed(2)} DH</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => openPDF(d)}
                        className="px-5 py-2 bg-emerald-600 text-white rounded-full shadow-sm hover:bg-emerald-700 flex items-center gap-2 text-sm"
                      >
                        <i className="ri-eye-line"></i> Aperçu
                      </button>
                      <button
                        onClick={() => requestDelete(d._id)}
                        className="px-5 py-2 bg-red-600 text-white rounded-full shadow-sm hover:bg-red-700 flex items-center gap-2 text-sm"
                      >
                        <i className="ri-delete-bin-line"></i> Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Header>

      {showPrepare && (
        <PrepareDevisFlow
          onClose={() => {
            setShowPrepare(false);
            setEditingQuote(null);
          }}
          existingQuote={editingQuote}
        />
      )}

      {previewDevis && (
        <DevisModel
          onClose={() => setPreviewDevis(null)}
          autoGeneratePDF={false}
          services={previewDevis.services || []}
          client={{ name: previewDevis.clientName || "-" }}
          idDevis={previewDevis.idDevis || `DEV-0000-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}`}
          calculs={{
            TVA: previewDevis.TVA || 20,
            TVAM: 0,
            priceTTC: previewDevis.totalTTC || 0,
            remise: previewDevis.remise || 0,
            remiseM: 0,
            frais: previewDevis.frais || 0,
          }}
          prixHT={previewDevis.totalHT || 0}
        />
      )}

      {showDeleteConfirm && (
        <ConfirmationModal
          title="Confirmation de suppression"
          description="Êtes-vous sûr de vouloir supprimer ce devis ?"
          onConfirm={handleDelete}
          onClose={() => {
            setShowDeleteConfirm(false);
            setDeleteTargetId(null);
          }}
        />
      )}
      {showDeleteSuccess && (
        <SuccessModal
          title="Suppression réussie"
          description="Le devis a été supprimé avec succès."
          type="success"
        />
      )}
    </div>
  );
}
