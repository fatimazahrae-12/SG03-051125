const Commande = require('../models/commandes.js');
const Assignation = require('../models/assignations.js');
const mongoose = require('mongoose');
const getNextSequence = require('../utils/getNextSequence.js');
const getInitiales = require('../utils/getInitiales.js');
const formatDate = require('../utils/formatDate.js');


const addCommande = async (req,res) => {
    try {
        const { clientId, clientName, clientCompany, clientType, assignationIds, status, priceTotal } = req.body;

        if (!clientId || !clientName) {
            return res.status(400).json({ message: "clientId et clientName sont requis" });
        }

        const orderNumber = await getNextSequence("commandeId");
        const datePart = formatDate(new Date());
        const paddedOrder = String(orderNumber).padStart(3, "0");
        const customId = `cmd-${paddedOrder}-${datePart}`;

        const commande = new Commande({
        _id: customId,
        clientId,
        clientName,
        clientCompany,
        clientType,
        assignationIds,
        status,
        priceTotal
        });

        const savedCommande = await commande.save();
        console.log('✅ Commande créée:', savedCommande._id);
        res.status(200).json(savedCommande);
    }
    catch (error) {
        console.error('❌ Erreur addCommande:', error.message);
        res.status(500).json({ message: "Erreur serveur: " + error.message });
    }
};


const updateCommande = async (req,res) => {
  let session;
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Connexion DB indisponible" });
    }
    session = await mongoose.startSession();
    session.startTransaction();
      const { id } = req.params;
      const updatedCommande = await Commande.findByIdAndUpdate(id, req.body, { new: true , session });
      if(!updatedCommande) {
          await session.abortTransaction();
          return res.status(404).json({message: "Commande Not Found!!"});
      }
      //console.log("Updated Commande : ",updatedCommande);
      await getNextSequence("devisId",session);
      await session.commitTransaction();
      res.status(200).json(updatedCommande);
  }
  catch (error) {
    if (session) await session.abortTransaction();
    res.status(500).json({message: error.message});
  }
  finally{
    if (session) await session.endSession();
  }
};


const getCommandes = async (req, res) => {
  try {
    const commandesWithServices = await Commande.aggregate([

      {
        $addFields: {
          clientIdObj: {
            $cond: {
              if: { $eq: [{ $type: "$clientId" }, "objectId"] },
              then: "$clientId",
              else: { $toObjectId: "$clientId" }
            }
          }
        }
      },
      {
        $lookup: {
          from: "assignations",
          localField: "_id",
          foreignField: "commandeId",
          as: "services"
        }
      },

      {
        $lookup: {
          from: "clients",
          localField: "clientIdObj",
          foreignField: "_id",
          as: "client"
        }
      },

      {
        $unwind: {
          path: "$client",
          preserveNullAndEmptyArrays: true
        }
      },

      {
        $project: {
          _id: 1,
          clientId: 1,
          clientName: {
            $cond: {
              if: { $eq: ["$client.type", "company"] },
              then: { $ifNull: ["$client.entreprise", "$clientName"] },
              else: { $ifNull: ["$client.name", "$clientName"] }
            }
          },
          clientCompany: { $ifNull: ["$client.entreprise", "$clientCompany"] },
          clientType: {
            $cond: {
              if: { $ne: ["$client.type", null] },
              then: "$client.type",
              else: "$clientType"
            }
          },
          status: 1,
          priceTotal: 1,
          createdAt: 1,
          services: {
            $map: {
              input: "$services",
              as: "service",
              in: {
                assignationId: "$$service._id",
                serviceId: "$$service.serviceId",
                serviceName: "$$service.serviceName",
                quantity: "$$service.quantity",
                price: "$$service.price",
                globalStatus: "$$service.globalStatus",
                collaborateurs: {
                    $map: {
                    input: "$$service.collaborateurs",
                    as: "collab",
                    in: {
                        name: "$$collab.name",
                        type: "$$collab.type"
                    }
                    }
                }
              }
            }
          }
        }
      }
    ]);

    const result = commandesWithServices.map(commande => {
      // Clean and validate names
      // Use client data from joined client collection if available, otherwise use stored data in commande
      const clientFromJoin = commande.client || {};
      
      const companyNameFromJoin = (clientFromJoin.entreprise && clientFromJoin.entreprise.trim() !== '') 
                                 ? clientFromJoin.entreprise 
                                 : null;
      
      const individualNameFromJoin = (clientFromJoin.name && clientFromJoin.name.trim() !== '') 
                                   ? clientFromJoin.name 
                                   : null;
      
      // Fallback to stored values in commande if client lookup failed
      const companyNameStored = (commande.clientCompany && commande.clientCompany !== '---' && commande.clientCompany.trim() !== '') 
                                 ? commande.clientCompany 
                                 : null;
      
      const individualNameStored = (commande.clientName && commande.clientName.trim() !== '') 
                                   ? commande.clientName 
                                   : null;
      
      // Prioritize joined client data, fallback to stored data
      const companyName = companyNameFromJoin || companyNameStored || null;
      const individualName = individualNameFromJoin || individualNameStored || null;
      
      // Use the clientType that was computed in the aggregation pipeline
      const type = commande.clientType || 'individual';
      
      // Determine display name based on type
      let displayName = 'Client Inconnu';
      
      if (type === 'company') {
          // For companies: Priority 1: Company Name, Priority 2: Contact Name
          displayName = companyName || individualName || 'Entreprise Sans Nom';
      } else {
          // For individuals: Priority 1: Individual Name, Priority 2: Company Name (fallback)
          displayName = individualName || companyName || 'Client Inconnu';
      }

      return {
        idCommande: commande._id,
        idClient: commande.clientId,
        clientName: displayName,
        clientCompany: companyName || commande.clientCompany || '---',
        clientType: type,
        statusCom: commande.status || '-',
        dateCommande: commande.createdAt,
        priceTotal: commande.priceTotal,
        services: commande.services.map(service => ({
          assignationId: service.assignationId,
          idService: service.serviceId,
          serviceName: service.serviceName,
          quantity: service.quantity,
          price: service.price,
          status: service.globalStatus,
          collaborateurs: Array.isArray(service.collaborateurs) && service.collaborateurs.length > 0
          ? service.collaborateurs
              .map(c => c.type ? `${c.name} - ${c.type}` : c.name)
              .join(", ")
          : "-"
        }))
      };
    });

    res.status(200).json(result);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteCommande = async (req, res) => {
  let session;
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Connexion DB indisponible" });
    }
    session = await mongoose.startSession();
    session.startTransaction();
    const { id } = req.params;

    // Supprime les assignations dans la transaction
    await Assignation.deleteMany({ commandeId: id }, { session });

    // Supprime la commande dans la transaction
    const deletedCommande = await Commande.findByIdAndDelete(id, { session });

    if (!deletedCommande) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Commande Not Found" });
    }

    await session.commitTransaction();
    res.status(200).json({ message: "Commande et ses services supprimés avec succès." });
  } catch (error) {
    if (session) await session.abortTransaction();
    res.status(500).json({ message: error.message });
  } finally {
    if (session) await session.endSession();
  }
};

module.exports = {
    addCommande,
    updateCommande,
    getCommandes,
    deleteCommande
}
