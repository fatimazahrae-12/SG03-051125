const express = require("express");
const router = express.Router();
const devisController = require("../controllers/devisController");

// ✅ POST - Créer un devis
router.post("/", devisController.createDevis);

// ✅ GET - Lister tous les devis
router.get("/", devisController.getAllDevis);

// ✅ GET - Récupérer un devis par ID
router.get("/:id", devisController.getOneDevis);

// ✅ PUT - Mettre à jour un devis
router.put("/:id", devisController.updateDevis);

// ✅ DELETE - Supprimer un devis
router.delete("/:id", devisController.deleteDevis);

module.exports = router;
