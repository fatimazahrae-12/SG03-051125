const express = require("express");
const router = express.Router();
const Impression = require("../models/impression");

// 🔹 GET - Liste de toutes les catégories
router.get("/", async (req, res) => {
  try {
    const data = await Impression.find();
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 🔹 POST - Ajouter une catégorie
router.post("/", async (req, res) => {
  try {
    const newService = new Impression(req.body);
    const saved = await newService.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 🔹 PUT - Modifier une catégorie
router.put("/:id", async (req, res) => {
  try {
    const updated = await Impression.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 🔹 DELETE - Supprimer une catégorie
router.delete("/:id", async (req, res) => {
  try {
    await Impression.findByIdAndDelete(req.params.id);
    res.json({ message: "Catégorie supprimée" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
