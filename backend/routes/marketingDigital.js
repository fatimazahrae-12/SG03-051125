const express = require("express");
const router = express.Router();
const MarketingDigital = require("../models/marketingDigital");

// 🔹 GET tous les services
router.get("/", async (req, res) => {
  try {
    const services = await MarketingDigital.find();
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 🔹 POST créer un service
router.post("/", async (req, res) => {
  try {
    const { code, title, basePrice, items } = req.body;
    const service = new MarketingDigital({ code, title, basePrice, items });
    const saved = await service.save();
    res.json(saved);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 🔹 PUT modifier un service
router.put("/:id", async (req, res) => {
  try {
    const service = await MarketingDigital.findById(req.params.id);
    if (!service) return res.status(404).json({ message: "Service non trouvé" });

    const { code, title, basePrice, items } = req.body;
    service.code = code;
    service.title = title;
    service.basePrice = basePrice;
    service.items = items;

    const updated = await service.save();
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 🔹 DELETE un service
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await MarketingDigital.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Service non trouvé" });
    res.json({ message: "Service supprimé" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
