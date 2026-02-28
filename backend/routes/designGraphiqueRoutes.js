const express = require("express");
const router = express.Router();
const DesignGraphique = require("../models/DesignGraphique");

// GET all designs
router.get("/", async (req, res) => {
  try {
    const designs = await DesignGraphique.find();
    res.json(designs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST add new design
router.post("/", async (req, res) => {
  try {
    const newDesign = new DesignGraphique(req.body);
    const savedDesign = await newDesign.save();
    res.status(201).json(savedDesign);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update design
router.put("/:id", async (req, res) => {
  try {
    const updatedDesign = await DesignGraphique.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedDesign);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE design
router.delete("/:id", async (req, res) => {
  try {
    await DesignGraphique.findByIdAndDelete(req.params.id);
    res.json({ message: "Design supprimé" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
