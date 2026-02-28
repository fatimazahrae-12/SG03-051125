const Client = require('../models/clients.js');
const Commande = require('../models/commandes.js');
const Assignation = require('../models/assignations.js');
const mongoose = require('mongoose');


const addClient = async (req, res) => {
  try {
    // Ensure type field exists, default to 'individual' if not provided
    const clientData = {
      ...req.body,
      type: req.body.type || 'individual'
    };

    console.log('Creating client with data:', clientData);

    const client = await Client.create(clientData);
    res.status(200).json(client);
  } catch (error) {
    console.error('Error creating client:', error);
    res.status(500).json({ message: error.message });
  }
}


const getClients = async (req, res) => {
  try {
    let clients = await Client.find({});

    // Ensure all clients have a type field
    for (const client of clients) {
      if (!client.type) {
        // Try to determine type based on existing fields
        if (client.entreprise || client.ice || client.rc) {
          client.type = 'company';
        } else {
          client.type = 'individual';
        }
        await client.save();
      }
    }

    res.status(200).json(clients);
  } catch (error) {
    console.error('Error getting clients:', error);
    res.status(500).json({ message: error.message });
  }
}


const updateClient = async (req, res) => {
  try {

    const { id } = req.params;
    const updatedClient = await Client.findByIdAndUpdate(id, req.body, { new : true });
    if (!updatedClient) {
      return res.status(404).json({ message: "Client Not Found!!" });
    }

    res.status(200).json(updatedClient);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}


const deleteClient = async (req, res) => {
  let session;
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Connexion DB indisponible" });
    }
    session = await mongoose.startSession();
    session.startTransaction();

    const { clientId } = req.params;
    const clientIdStr = clientId.toString();

    // Trouver toutes les commandes du client
    const commandes = await Commande.find({ clientId: clientIdStr }).session(session);
    const commandesIds = commandes.map(c => c._id);

    // Supprimer les assignations liées à ces commandes
    await Assignation.deleteMany({ commandeId: { $in: commandesIds } }).session(session);

    // Supprimer les commandes du client
    await Commande.deleteMany({ clientId: clientIdStr }).session(session);

    // Supprimer le client
    const deletedClient = await Client.findByIdAndDelete(clientId, { session });

    if (!deletedClient) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Client Not Found" });
    }

    await session.commitTransaction();

    res.status(200).json({ message: "Client, ses commandes et leurs services supprimés avec succès." });

  } catch (error) {
    if (session) await session.abortTransaction();
    res.status(500).json({ message: error.message });
  } finally {
    if (session) await session.endSession();
  }
};


const getClientsWithCommandes = async (req, res) => {
  try {
    const clientsWithCommandes = await Client.aggregate([

      {
        $addFields: {
          stringId: { $toString: "$_id" }
        }
      },

      {
        $lookup: {
          from: "commandes",
          localField: "stringId",
          foreignField: "clientId",
          as: "commandes"
        }
      },
      {
        $project: {
          id: "$stringId",
          type: 1,
          name: 1,
          entreprise: 1,
          ice: 1,
          rc: 1,
          phone: 1,
          email: 1,
          adresse: 1,
          createdAt: 1,
          commandes: {
            $map: {
              input: "$commandes",
              as: "cmd",
              in: {
                id: "$$cmd._id",
                date: "$$cmd.createdAt",
                price: "$$cmd.priceTotal",
                status: "$$cmd.status"
              }
            }
          }
        }
      }
    ]);
    //console.log("Clients : ", clientsWithCommandes);
    res.status(200).json(clientsWithCommandes);

  } catch (error) {
    console.error("Erreur lors de la récupération des clients avec commandes :", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

const getClientsWithCommandesAndAssignations = async (req, res) => {
  try {
    const clientsWithDetails = await Client.aggregate([
      {
        $addFields: {
          stringId: { $toString: "$_id" }
        }
      },
      {
        $lookup: {
          from: "commandes",
          localField: "stringId",
          foreignField: "clientId",
          as: "commandes"
        }
      },
      {
        $unwind: {
          path: "$commandes",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $lookup: {
          from: "assignations",
          localField: "commandes._id",
          foreignField: "commandeId",
          as: "commandes.services"
        }
      },
      {
        $group: {
          _id: "$_id",
          name: { $first: "$name" },
          entreprise: { $first: "$entreprise" },
          phone: { $first: "$phone" },
          email: { $first: "$email" },
          adresse: { $first: "$adresse" },
          createdAt: { $first: "$createdAt" },
          commandes: { $push: "$commandes" }
        }
      },
      {
        $project: {
          id: { $toString: "$_id" },
          type: 1,
          name: 1,
          entreprise: 1,
          ice: 1,
          rc: 1,
          phone: 1,
          email: 1,
          adresse: 1,
          createdAt: 1,
          commandes: {
            $map: {
              input: "$commandes",
              as: "cmd",
              in: {
                id: "$$cmd._id",
                date: "$$cmd.createdAt",
                price: "$$cmd.priceTotal",
                status: "$$cmd.status",
                services: {
                  $map: {
                    input: "$$cmd.services",
                    as: "service",
                    in: {
                      assignationId: "$$service._id",
                      id: "$$service.serviceId",
                      name: "$$service.serviceName",
                      quantity: "$$service.quantity",
                      price: "$$service.price",
                      status: "$$service.globalStatus",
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
          }
        }
      }
    ]);
    //console.log(clientsWithDetails);
    res.status(200).json(clientsWithDetails);
  } catch (error) {
    console.error("Erreur lors de la récupération des clients avec détails :", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

module.exports = {
  addClient,
  getClients,
  updateClient,
  deleteClient,
  getClientsWithCommandes,
  getClientsWithCommandesAndAssignations
}
