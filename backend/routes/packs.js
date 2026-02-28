const express = require('express');
const packsRouter = express.Router();
const { authenticateToken, authorizeRole } = require('../middlewares/index.js');
const { getPacks, addPack, updatePack, deletePack } = require('../controllers/packs.js');

// Make sure these routes are correctly defined
packsRouter.get('/', authenticateToken, authorizeRole('admin'), getPacks);
packsRouter.post('/', authenticateToken, authorizeRole('admin'), addPack);
packsRouter.put('/:id', authenticateToken, authorizeRole('admin'), updatePack);
packsRouter.delete('/:id', authenticateToken, authorizeRole('admin'), deletePack);

module.exports = packsRouter;