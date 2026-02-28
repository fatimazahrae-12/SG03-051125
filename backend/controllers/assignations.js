const Assignation = require('../models/assignations.js');
const Commande = require('../models/commandes.js');
const mongoose = require('mongoose');

const addAssignation = async ( req , res ) => {
    try {
        const assignation = await Assignation.create(req.body);
        res.status(200).json(assignation);
    }
    catch ( error ) {
        res.status(500).json({message: error.message});
    }
};

const deleteAssignation = async (req, res) => {
  let session;
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Connexion DB indisponible" });
    }

    session = await mongoose.startSession();
    session.startTransaction();

    const { id } = req.params;

    // Trouve et supprime l’assignation
    const assignation = await Assignation.findByIdAndDelete(id, { session });
    if (!assignation) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Assignation Not Found" });
    }

    const commandeId = assignation.commandeId;

    // Supprime l'id de l'assignation dans la commande
    await Commande.updateOne(
      { _id: commandeId },
      { $pull: { assignationIds: id } },
      { session }
    );

    // Vérifie si assignationIds est vide après suppression
    const commande = await Commande.findById(commandeId).session(session);
    if (!commande) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Commande non trouvée" });
    }

    if (commande.assignationIds.length === 0) {
      // Supprime la commande si plus aucune assignation
      await Commande.deleteOne({ _id: commandeId }, { session });
    } else {
      // Mets à jour le priceTotal avec la somme des assignations restantes
      const aggResult = await Assignation.aggregate([
        { $match: { commandeId: commandeId } },
        { $group: { _id: null, totalPrice: { $sum: "$price" } } }
      ]).session(session);

      const newPriceTotal = aggResult.length > 0 ? aggResult[0].totalPrice : 0;

      await Commande.updateOne(
        { _id: commandeId },
        { $set: { priceTotal: newPriceTotal } },
        { session }
      );

      // Recalcul du statut global de la commande
      const assignationsDeCommande = await Assignation.find({
        commandeId: commandeId
      }).session(session);

      const statutsServices = assignationsDeCommande.map(a => a.globalStatus);

      let globalCommandeStatus = 'En attente';
      if (statutsServices.includes('Bloqué')) {
        globalCommandeStatus = 'Bloqué';
      } else if (new Set(statutsServices).size === 1) {
        globalCommandeStatus = statutsServices[0];
      } else {
        const ordre = ['En attente', 'En cours', 'Terminé'];
        const indices = statutsServices.map(s => ordre.indexOf(s)).filter(i => i !== -1);
        if (indices.length > 0) {
          globalCommandeStatus = ordre[Math.min(...indices)];
        }
      }

      // Mise à jour du statut de la commande
      await Commande.updateOne(
        { _id: commandeId },
        { $set: { status: globalCommandeStatus } },
        { session }
      );
    }

    await session.commitTransaction();

    res.status(200).json({ message: "Service supprimé et commande modifiée avec succès." });
  } catch (error) {
    if (session) await session.abortTransaction();
    console.error("[deleteAssignation]", error);
    res.status(500).json({ message: error.message });
  } finally {
    if (session) await session.endSession();
  }
};

const updateAssignStatus = async (req, res) => {
  try {
    const { assignationId, membreId } = req.params;
    const { newStatus } = req.body;

    console.log(`[updateAssignStatus] Start. AssignationId: "${assignationId}", MembreId: "${membreId}", NewStatus: "${newStatus}"`);

    const assignation = await Assignation.findById(assignationId);
    if (!assignation) {
      console.error(`[updateAssignStatus] Assignation not found with ID: ${assignationId}`);
      return res.status(404).json({ message: "Assignation non trouvée" });
    }

    // Manual find with loose comparison
    const collaboratorIndex = assignation.collaborateurs.findIndex(c => {
      const cId = c.collaborateurId ? c.collaborateurId.toString().trim() : '';
      const mId = membreId ? membreId.toString().trim() : '';
      return cId === mId;
    });

    if (collaboratorIndex === -1) {
      console.error(`[updateAssignStatus] Collaborator not found. MembreId: "${membreId}". Available Collaborators:`, 
        assignation.collaborateurs.map(c => ({ id: c.collaborateurId, name: c.name }))
      );
      return res.status(404).json({ message: "Collaborateur non trouvé dans l'assignation" });
    }

    console.log(`[updateAssignStatus] Found collaborator at index ${collaboratorIndex}. Old Status: ${assignation.collaborateurs[collaboratorIndex].assignStatus}`);

    // Update status
    assignation.collaborateurs[collaboratorIndex].assignStatus = newStatus;
    
    // Mark modified just in case
    assignation.markModified('collaborateurs');

    // Recalculate global status
    const statutsMembres = assignation.collaborateurs.map((c) => c.assignStatus || 'En attente');
    let globalServiceStatus = 'En attente';
    
    if (statutsMembres.some((s) => s === 'Bloqué' || s === 'BloquÃ©')) {
      globalServiceStatus = 'Bloqué';
    } else if (new Set(statutsMembres).size === 1) {
      globalServiceStatus = statutsMembres[0];
    } else {
      const ordre = ['En attente', 'En cours', 'Terminé', 'TerminÃ©'];
      const indices = statutsMembres
        .map((s) => ordre.indexOf(s))
        .filter((i) => i !== -1);
      
      if (indices.length > 0) {
        globalServiceStatus = ordre[Math.min(...indices)];
      }
    }
    
    assignation.globalStatus = globalServiceStatus;

    const savedAssignation = await assignation.save();
    console.log(`[updateAssignStatus] Saved Assignation. New Global Status: ${savedAssignation.globalStatus}, Collab Status: ${savedAssignation.collaborateurs[collaboratorIndex].assignStatus}`);
    
    // Verify the save was successful
    const verifiedAssignation = await Assignation.findById(assignationId);
    console.log(`[updateAssignStatus] Verified Assignation. Global Status: ${verifiedAssignation.globalStatus}, Collab Status: ${verifiedAssignation.collaborateurs[collaboratorIndex].assignStatus}`);

    // Update related Commande
    const commande = await Commande.findOne({ assignationIds: assignation._id });
    if (commande) {
      const assignationsDeCommande = await Assignation.find({
        _id: { $in: commande.assignationIds },
      });

      const statutsServices = assignationsDeCommande.map((a) => a.globalStatus);
      let globalCommandeStatus = 'En attente';
      if (statutsServices.some((s) => s === 'Bloqué' || s === 'BloquÃ©')) {
        globalCommandeStatus = 'Bloqué';
      } else if (new Set(statutsServices).size === 1) {
        globalCommandeStatus = statutsServices[0];
      } else {
        const ordre = ['En attente', 'En cours', 'Terminé', 'TerminÃ©'];
        const indices = statutsServices.map((s) => ordre.indexOf(s)).filter((i) => i !== -1);
        if (indices.length > 0) {
          globalCommandeStatus = ordre[Math.min(...indices)];
        }
      }

      commande.status = globalCommandeStatus;
      await commande.save();
      console.log(`[updateAssignStatus] Updated Commande Status: ${commande.status}`);
    } else {
        console.warn(`[updateAssignStatus] Related Commande not found for assignation ${assignation._id}`);
    }

    return res.json({
      message: "Statuts mis à jour",
      assignation: verifiedAssignation || savedAssignation,
      commande,
      updatedFields: {
        globalStatus: verifiedAssignation?.globalStatus || savedAssignation.globalStatus,
        collaboratorStatus: verifiedAssignation?.collaborateurs[collaboratorIndex]?.assignStatus || savedAssignation.collaborateurs[collaboratorIndex].assignStatus
      }
    });
  } catch (error) {
    console.error(`[updateAssignStatus] Exception:`, error);
    return res.status(500).json({ message: error.message });
  }
};

const markReadAssignation = async (req, res) => {
  try {
    const { assignId, collabId } = req.params;

    const result = await Assignation.updateOne(
      { _id: assignId, "collaborateurs.collaborateurId": collabId },
      { $set: { "collaborateurs.$.isUnread": false } },
      { new: true }
    );
    if(!result){
      return res.status(404).json({ message: "Assignation ou collaborateur non trouvé" });
    }

    return res.status(200).json({ message: "Assignation marquée comme lue pour le collaborateur." });
  } catch (error) {
    console.error("Erreur:", error);
    return res.status(500).json({ message: error.message });
  }
};


const getTasksByMember = async (req, res) => {
  try {
    // Get all assignations
    const assignations = await Assignation.find({});
    
    // Create a map to store task counts per member
    const taskCounts = {};
    
    assignations.forEach(assignation => {
      assignation.collaborateurs.forEach(collaborateur => {
        const memberId = collaborateur.collaborateurId;
        if (memberId) {
          if (!taskCounts[memberId]) {
            taskCounts[memberId] = {
              total: 0,
              enAttente: 0,
              enCours: 0,
              termine: 0,
              bloque: 0
            };
          }
          
          taskCounts[memberId].total++;
          
          const status = collaborateur.assignStatus?.toLowerCase();
          if (status === 'en attente') {
            taskCounts[memberId].enAttente++;
          } else if (status === 'en cours') {
            taskCounts[memberId].enCours++;
          } else if (status === 'terminé' || status === 'termine') {
            taskCounts[memberId].termine++;
          } else if (status === 'bloqué' || status === 'bloque') {
            taskCounts[memberId].bloque++;
          }
        }
      });
    });
    
    return res.status(200).json(taskCounts);
  } catch (error) {
    console.error("Erreur:", error);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
    addAssignation,
    deleteAssignation,
    updateAssignStatus,
    markReadAssignation,
    getTasksByMember
}
