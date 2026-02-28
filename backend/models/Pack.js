const mongoose = require('mongoose');

const PackServiceSchema = new mongoose.Schema({
  serviceId: { type: String, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, default: 1 }
});

const PackSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  services: { type: [PackServiceSchema], required: true },
  basePrice: { type: Number, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Update the updatedAt timestamp before saving
PackSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Pack', PackSchema);
