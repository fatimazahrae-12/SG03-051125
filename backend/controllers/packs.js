const Pack = require('../models/Pack');

// Get all packs
const getPacks = async (req, res) => {
  try {
    const packs = await Pack.find({});
    res.status(200).json(packs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// controllers/packs.js - addPack function
const addPack = async (req, res) => {
  try {
    console.log('Received pack data:', req.body); // Debug log
    
    const pack = await Pack.create(req.body);
    
    console.log('Pack created:', pack); // Debug log
    
    // Make sure to send JSON response
    res.status(201).json(pack);
  } catch (error) {
    console.error('Error creating pack:', error); // Debug log
    res.status(500).json({ 
      message: error.message,
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

// Update a pack
const updatePack = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedPack = await Pack.findByIdAndUpdate(id, req.body, { new: true });
    if (!updatedPack) {
      return res.status(404).json({ message: "Pack introuvable" });
    }
    res.status(200).json(updatedPack);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a pack
const deletePack = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedPack = await Pack.findByIdAndDelete(id);
    if (!deletedPack) {
      return res.status(404).json({ message: "Pack introuvable" });
    }
    res.status(200).json({ message: "Pack supprimé avec succès" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getPacks,
  addPack,
  updatePack,
  deletePack
};
