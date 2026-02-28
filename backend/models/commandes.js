const mongoose = require('mongoose');

const CommandeSchema = mongoose.Schema(
    {
        _id: String,
        clientId: String,
        clientName: String,
        clientCompany: String,
        clientType: String,
        assignationIds: [String],
        status: String,
        priceTotal: Number
    },
    {
        timestamps: true,
    }
);

const Commande = mongoose.model("Commande",CommandeSchema);

module.exports = Commande;