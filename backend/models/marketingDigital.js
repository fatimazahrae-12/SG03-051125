const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  code: { type: String, default: "" },
  title: { type: String, default: "" },
  price: { type: Number, default: 0 },
});

const marketingDigitalSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  basePrice: { type: Number, required: true },
  items: { type: [itemSchema], default: [] },
}, { timestamps: true });

module.exports = mongoose.model("MarketingDigital", marketingDigitalSchema);
