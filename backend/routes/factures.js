const express = require('express');
const facturesRouter = express.Router();

const { authenticateToken, authorizeRole } = require('../middlewares/index.js');
const { addFacture, getFactures, deleteFacture } = require('../controllers/factures.js');

facturesRouter.get('/',authenticateToken, authorizeRole('admin'), getFactures);
facturesRouter.post('/',authenticateToken, authorizeRole('admin'), addFacture);
facturesRouter.delete('/:id',authenticateToken, authorizeRole('admin'), deleteFacture);

module.exports = facturesRouter;