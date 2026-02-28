const mongoose = require("mongoose");

const ItemSchema = new mongoose.Schema({
  code: { type: String, required: true },
  title: { type: String, required: true },
  price: { type: Number, required: true },
});

const Design3DServiceSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  basePrice: { type: Number, required: true },
  items: [ItemSchema],
});

module.exports = mongoose.model("Design3DService", Design3DServiceSchema);
