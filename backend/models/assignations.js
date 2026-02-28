const mongoose = require("mongoose");

const CollaborateurSchema = new mongoose.Schema({
  collaborateurId: String,
  name: String,
  assignStatus: String,
  type: String,
  isUnread: { type: Boolean, default: true },  
}, { _id: false });


const AssignationSchema = new mongoose.Schema({
  commandeId: String,
  clientId: String,
  serviceId: String,
  serviceName: String,
  quantity: Number,
  price: Number,
  globalStatus: String,
  collaborateurs: [CollaborateurSchema],
}, {
  timestamps: true
});

module.exports = mongoose.model("Assignation", AssignationSchema);
