const mongoose = require("mongoose");

const ItemSchema = new mongoose.Schema({
  code: { type: String, required: true },
  title: { type: String, required: true },
  price: { type: Number, required: true },
});

const ServiceSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  basePrice: { type: Number, required: true },
  items: [ItemSchema],
}, { timestamps: true });

const Service = mongoose.models.Service || mongoose.model("Service", ServiceSchema);

module.exports = Service;
