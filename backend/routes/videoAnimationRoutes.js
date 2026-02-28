const express = require('express');
const router = express.Router();
const VideoAnimation = require('../models/videoAnimation');

// GET all services
router.get('/', async (req, res) => {
  try {
    const services = await VideoAnimation.find();
    res.json(services);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST a new service
router.post('/', async (req, res) => {
  const service = new VideoAnimation(req.body);
  try {
    const newService = await service.save();
    res.status(201).json(newService);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT (update) a service
router.put('/:id', async (req, res) => {
  try {
    const updatedService = await VideoAnimation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedService);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE a service
router.delete('/:id', async (req, res) => {
  try {
    await VideoAnimation.findByIdAndDelete(req.params.id);
    res.json({ message: 'Service supprimé' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
