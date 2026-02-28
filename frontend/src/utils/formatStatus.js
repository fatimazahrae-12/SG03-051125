export function formatStatus(status) {
    switch (status) {
        case "Terminé":
            return "✅ Terminé";
        case "Livré":
            return "📦 Livré";
        case "En attente":
            return "🕓 En attente";
        case "En cours":
            return "🔧 En cours";
        case "Bloqué":
            return "⛔ Bloqué";
        default:
            return status || "-";
    }
};
