const mongoose = require("mongoose");
const Facture = require('../models/factures.js');
const getNextSequence = require('../utils/getNextSequence.js');
const formatDate = require('../utils/formatDate.js');
const Assignation = require('../models/assignations.js');
const Services = require('../models/services.js');




const addFacture = async (req, res) => {
  let session;
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Connexion DB indisponible" });
    }
    session = await mongoose.startSession();
    await session.withTransaction(async () => {
      const { idCommande, idClient, calculs, factureSettings } = req.body;

      // On passe la session pour que l'incrémentation soit dans la transaction
      const orderNumber = await getNextSequence("factureId", session);
      const datePart = formatDate(new Date());
      const paddedOrder = String(orderNumber).padStart(3, "0");

      const factureId = `FAC-${paddedOrder}-${datePart}`;

      const facture = new Facture({
        id: factureId,
        idCommande,
        idClient,
        calculs,
        factureSettings,
      });

      const savedFacture = await facture.save({ session });

      res.status(200).json(savedFacture);
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  } finally {
    if (session) await session.endSession();
  }
};

const getFactures = async (req,res) => {
    try{
        const factures = await Facture.find({});
        res.status(200).json(factures);
    }
    catch (error) {
        res.status(500).json({message: error.message});
    }
};

const deleteFacture = async (req,res) => {
    try{
        const { id } = req.params;
        const facture = await Facture.findByIdAndDelete(id);
        if(!facture) {
            return res.status(404).json({message: "Facture Not Found!!"});
        }
        res.status(200).json({message: "Facture supprimée avec succés!!"});
    }
    catch (error) {
        res.status(500).json({message: error.message});
    }
};


module.exports = {
    addFacture,
    getFactures,
    deleteFacture
}
