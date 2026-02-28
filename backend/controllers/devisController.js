const Devis = require('../models/Devis');
const DevisCounter = require('../models/DevisCounter');
const formatDate = require('../utils/formatDate.js');


/* -------------------------------------------------------------------------- */
/*                           GENERATE SEQ & NUMBER                            */
/* -------------------------------------------------------------------------- */

async function getNextSeq(name) {
  const updated = await DevisCounter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return updated.seq;
}

function formatNumber(seq) {
  const datePart = formatDate(new Date());
  return `DEV-${String(seq).padStart(4, '0')}-${datePart}`;
}

/* -------------------------------------------------------------------------- */
/*                                  CREATE                                    */
/* -------------------------------------------------------------------------- */
exports.createDevis = async (req, res) => {
  try {
    const {
      clientName,
      clientId,
      clientCIN,
      clientEmail,
      clientPhone,
      services = [],
      totalHT,
      TVA,
      totalTTC,
      remise = 0,
      frais = 0
    } = req.body;

    if (!clientName || !services || services.length === 0 || !totalHT || !totalTTC)
      return res.status(400).json({ message: 'Champs requis manquants' });

    const seq = await getNextSeq('devis');
    const datePart = formatDate(new Date());
    const paddedOrder = String(seq).padStart(4, '0');

    const idDevis = `DEV-${paddedOrder}-${datePart}`;

    const newDevis = new Devis({
      idDevis,
      clientId,
      clientName,
      clientCIN,
      clientEmail,
      clientPhone,
      services,
      totalHT,
      TVA,
      totalTTC,
      remise,
      frais,
      status: 'draft'
    });

    const saved = await newDevis.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('Erreur createDevis:', err);
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

/* -------------------------------------------------------------------------- */
/*                                    READ                                    */
/* -------------------------------------------------------------------------- */
exports.getAllDevis = async (req, res) => {
  try {
    const devis = await Devis.find().sort({ createdAt: -1 });
    res.json(devis);
  } catch (err) {
    console.error("Erreur getAllDevis:", err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

exports.getOneDevis = async (req, res) => {
  try {
    const devis = await Devis.findById(req.params.id);
    if (!devis)
      return res.status(404).json({ message: "Devis introuvable" });

    res.json(devis);
  } catch (err) {
    console.error("Erreur getOneDevis:", err);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

/* -------------------------------------------------------------------------- */
/*                                   UPDATE                                   */
/* -------------------------------------------------------------------------- */
exports.updateDevis = async (req, res) => {
  try {
    const { id } = req.params;

    const allowedFields = [
      "clientName",
      "clientId",
      "clientCIN",
      "clientEmail",
      "clientPhone",
      "services",
      "totalHT",
      "TVA",
      "totalTTC",
      "remise",
      "frais",
      "status"
    ];

    let updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    updateData.updatedAt = Date.now();

    const updated = await Devis.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!updated)
      return res.status(404).json({ message: "Devis introuvable" });

    res.json(updated);

  } catch (err) {
    console.error("Erreur updateDevis:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

/* -------------------------------------------------------------------------- */
/*                                   DELETE                                   */
/* -------------------------------------------------------------------------- */
exports.deleteDevis = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Devis.findByIdAndDelete(id);

    if (!deleted)
      return res.status(404).json({ message: "Devis introuvable" });

    res.json({ message: "Devis supprimé avec succès" });

  } catch (err) {
    console.error("Erreur deleteDevis:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

