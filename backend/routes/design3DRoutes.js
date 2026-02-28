const express = require("express");
const router = express.Router();
const Design3DService = require("../models/Design3DService");

// ➕ Ajouter un service
router.post("/", async (req, res) => {
  try {
    const newService = new Design3DService(req.body);
    await newService.save();
    res.status(201).json(newService);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 📋 Récupérer tous les services
router.get("/", async (req, res) => {
  try {
    const services = await Design3DService.find();
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✏️ Modifier un service
router.put("/:id", async (req, res) => {
  try {
    const updated = await Design3DService.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ❌ Supprimer un service
router.delete("/:id", async (req, res) => {
  try {
    await Design3DService.findByIdAndDelete(req.params.id);
    res.json({ message: "Service supprimé avec succès" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
