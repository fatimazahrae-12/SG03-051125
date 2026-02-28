const express = require('express');
const router = express.Router();
const Catalogue = require('../models/catalogue');

// GET : tous les catalogues
router.get('/', async (req, res) => {
  try {
    const catalogues = await Catalogue.find();
    res.json(catalogues);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST : ajouter un catalogue
router.post('/', async (req, res) => {
  try {
    const { title, basePrice, details } = req.body;
    const newCatalogue = new Catalogue({ title, basePrice, details });
    const saved = await newCatalogue.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT : modifier un catalogue
router.put('/:id', async (req, res) => {
  try {
    const updated = await Catalogue.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE : supprimer un catalogue
router.delete('/:id', async (req, res) => {
  try {
    await Catalogue.findByIdAndDelete(req.params.id);
    res.json({ message: 'Catalogue supprimé' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
