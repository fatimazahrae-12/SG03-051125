const mongoose = require("mongoose");

// Chaque pack appartient à une catégorie de service
const packSchema = new mongoose.Schema({
  title: { type: String, required: true },
  basePrice: { type: Number, required: true },
  details: { type: [String], default: [] },
});

const impressionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // nom de la catégorie (ex: Flyers & Dépliants)
    packs: { type: [packSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Impression", impressionSchema);
