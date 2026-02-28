const express = require('express');
const commandesRouter = express.Router();

const { authenticateToken, authorizeRole } = require('../middlewares/index.js');
const { addCommande, updateCommande, getCommandes, deleteCommande } = require ('../controllers/commandes.js');

commandesRouter.post('/',authenticateToken, authorizeRole('admin'), addCommande);
commandesRouter.put('/:id',authenticateToken, authorizeRole('admin'), updateCommande);
commandesRouter.get('/',authenticateToken, authorizeRole('admin'), getCommandes);
commandesRouter.delete('/:id',authenticateToken, authorizeRole('admin'), deleteCommande);

module.exports = commandesRouter;