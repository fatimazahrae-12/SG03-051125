const mongoose = require('mongoose');

const CatalogueSchema = new mongoose.Schema({
  title: { type: String, required: true },
  basePrice: { type: Number, required: true },
  details: { type: [String], default: [] },
  code: { type: String, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Catalogue', CatalogueSchema);
