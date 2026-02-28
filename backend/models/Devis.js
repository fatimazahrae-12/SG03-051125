const mongoose = require('mongoose');

const SubServiceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, default: 0 },
  quantity: { type: Number, default: 1 }
}, { _id: false });

const ServiceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1 },
  price: { type: Number, required: true },
  subServices: [SubServiceSchema]
}, { _id: false });

const devisSchema = new mongoose.Schema({
  idDevis: { type: String, required: true, unique: true },
  clientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client' },
  clientName: { type: String, required: true },
  clientCIN: { type: String },
  clientEmail: { type: String },
  clientPhone: { type: String },
  services: [ServiceSchema],
  totalHT: { type: Number, required: true },
  TVA: { type: Number, default: 20 }, // Fixed VAT rate of 20%
  totalTTC: { type: Number, required: true },
  remise: { type: Number, default: 0 },
  frais: { type: Number, default: 0 },
  status: { type: String, enum: ['draft', 'sent', 'accepted', 'rejected'], default: 'draft' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Devis', devisSchema);