const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  code: String,
  title: String,
  price: Number,
});

const designGraphiqueSchema = new mongoose.Schema({
  code: String,
  title: String,
  basePrice: Number,
  items: [itemSchema],
});

module.exports = mongoose.model("DesignGraphique", designGraphiqueSchema);
