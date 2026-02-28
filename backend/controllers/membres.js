const Member = require('../models/membres.js');
const User = require('../models/users.js');
const mongoose = require('mongoose');


const addMember = async (req, res) => {
  let session;
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Connexion DB indisponible" });
    }
    session = await mongoose.startSession();
    session.startTransaction();

    const [member]= await Member.create([req.body], { session });

    const newUser = new User({
      email: req.body.email,
      password: req.body.password,
      role: 'membre',
      memberId: member._id,
    });

    await newUser.save({ session });

    await session.commitTransaction();
    session.endSession();

    res.status(200).json(member);
  } catch (error) {
    if (session) await session.abortTransaction();
    if (session) session.endSession();
    res.status(500).json({ message: error.message });
  }
};


const getMember = async (req, res) => {
  try {

    const membreId = new mongoose.Types.ObjectId(req.params.id);

    const membreWithAssignations = await Member.aggregate([
      { $match: { _id: membreId } },
      {
        $lookup: {
          from: "assignations",
          let: { membreId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $in: [
                    { $toString: "$$membreId" },
                    {
                      $map: {
                        input: "$collaborateurs",
                        as: "c",
                        in: { $toString: "$$c.collaborateurId" }
                      }
                    },
                  ],
                },
              },
            },
            {
              $project: {
                _id: 1,
                commandeId: 1,
                createdAt: 1,
                clientId: 1,
                serviceId: 1,
                serviceName: 1,
                quantity: 1,
                collaborateurs: 1,
                globalStatus: 1
              },
            },
          ],
          as: "assignations",
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          job: 1,
          type: 1,
          phone: 1,
          email: 1,
          createdAt: 1,
          assignations: 1,
        },
      },
    ]);

    if (!membreWithAssignations.length) {
      return res.status(404).json({ message: "Membre non trouvé" });
    }

    const membre = membreWithAssignations[0];

    const result = {
      id: membre._id,
      name: membre.name,
      job: membre.job,
      type: membre.type,
      phone: membre.phone,
      email: membre.email,
      assignedServices: membre.assignations.map((service) => {
        // Trouver le collaborateur/membre cherché dans le tableau collaborateurs pour récupérer son assignStatus et son isUnread field
        const collabAssign = service.collaborateurs.find(
          (coll) => coll.collaborateurId.toString() === membre._id.toString()
        );

        const memberStatus = collabAssign ? collabAssign.assignStatus : null;

        return {
          assignId: service._id,
          serviceId: service.serviceId,
          serviceName: service.serviceName,
          commandeId: service.commandeId,
          commandeDate: service.createdAt,
          clientId: service.clientId,
          isUnread: collabAssign ? collabAssign.isUnread : false,
          quantity: service.quantity,
          status: memberStatus || service.globalStatus || 'En attente',
          globalStatus: service.globalStatus || 'En attente',
          collegues: service.collaborateurs
            .filter((coll) => coll.collaborateurId.toString() !== membre._id.toString())
            .map((coll) => ({
              id: coll.collaborateurId,
              name: coll.name,
              status: coll.assignStatus || service.globalStatus || 'En attente',
            })),
        };
      }),
    };

    return res.json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Erreur serveur" });
  }
};


const getMembers = async (req,res) => {
    try{
        const members = await Member.find({});
        res.status(200).json(members);
    }catch(error){
        res.status(500).json({message: error.message});
    }
};


const updateMember = async (req, res) => {
  let session;
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Connexion DB indisponible" });
    }
    session = await mongoose.startSession();
    session.startTransaction();

    const { id } = req.params;
    const updateData = req.body;

    // Mettre à jour le membre
    const updatedMember = await Member.findByIdAndUpdate(id, updateData, { new: true, session });
    if (!updatedMember) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Membre non trouvé" });
    }

    // Si l'email ou mot de passe est modifié, mettre à jour aussi dans User
    if (updateData.email || updateData.password) {
      const user = await User.findOne({ memberId: id }).session(session);
      if (user) {
        if (updateData.email) {
          console.log("Email modifié");
          user.email = updateData.email;
        }
        if (updateData.password) {
          console.log("Mot de passe modifié");
          user.password = updateData.password;
        }
        await user.save({ session });
      }
    }

    await session.commitTransaction();
    session.endSession();

    res.status(200).json(updatedMember);
  } catch (error) {
    if (session) await session.abortTransaction();
    if (session) session.endSession();
    res.status(500).json({ message: error.message });
  }
};


const deleteMember = async (req,res) => {
  let session;
  try{
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ message: "Connexion DB indisponible" });
    }
    session = await mongoose.startSession();
    session.startTransaction();

    const {id} = req.params;
    const member = await Member.findByIdAndDelete(id,{ session });
    const user = await User.findOneAndDelete({ memberId: id },{ session });
    if(!member){
      await session.abortTransaction();
      return res.status(404).json({message: "Member Not Found!!"});
    }
    if(!user) {
      await session.abortTransaction();
      return res.status(404).json({message: "User Not Found!!"});        
    }
    await session.commitTransaction();
    res.status(200).json({message: "Member and User deleted successfully"});
  }catch(error){
    if (session) await session.abortTransaction();
    console.error(error);
    res.status(500).json({message: error.message});
  } finally {
    if (session) await session.endSession();
  }
}

module.exports = {
    addMember,
    getMembers,
    updateMember,
    deleteMember,
    getMember
}
