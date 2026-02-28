const mongoose = require('mongoose');

const PackSchema = new mongoose.Schema({
  title: { type: String, required: true },
  basePrice: { type: Number, required: true },
  details: { type: [String], default: [] },
});

const VideoAnimationSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  packs: { type: [PackSchema], default: [] },
}, { timestamps: true });

module.exports = mongoose.model('VideoAnimation', VideoAnimationSchema);
