const mongoose = require('mongoose');

const CalculsSchema = new mongoose.Schema({
  TVA: { type: Number, required: true },
  TVAM: { type: Number, required: true },
  remise: { type: Number, required: true },
  remiseM: { type: Number, required: true },
  frais: { type: Number, required: true },
  priceTTC: { type: Number, required: true }
}, { _id: false });


const FactureSettingsSchema = new mongoose.Schema({
  id: { type: String, required: true },
  dateEmission: { 
    type: Date, 
    required: true,
    get: (date) => date ? date.toISOString().split("T")[0] : null 
  },
  dateEcheance: { 
    type: Date, 
    //required: true,
    get: (date) => date ? date.toISOString().split("T")[0] : null 
  },
  notes: { type: String }
}, { _id: false, toJSON: { getters: true }, toObject: { getters: true } });


const FactureSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  idCommande: { type: String, required: true },
  idClient: { type: String, required: true },
  calculs: { type: CalculsSchema, required: true },
  factureSettings: { type: FactureSettingsSchema, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Facture', FactureSchema);