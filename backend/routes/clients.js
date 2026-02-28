const express = require('express');
const clientsRouter = express.Router();
const { authenticateToken, authorizeRole } = require('../middlewares/index.js');
const {addClient, getClients, updateClient, deleteClient, getClientsWithCommandes, getClientsWithCommandesAndAssignations} = require('../controllers/clients.js');

clientsRouter.post('/', authenticateToken, authorizeRole('admin'), addClient);
clientsRouter.get('/',authenticateToken, authorizeRole('admin'), getClients);
clientsRouter.put('/:id',authenticateToken, authorizeRole('admin'), updateClient);
clientsRouter.delete('/:clientId',authenticateToken, authorizeRole('admin'), deleteClient);
clientsRouter.get('/commandes',authenticateToken, authorizeRole('admin'), getClientsWithCommandes);
clientsRouter.get('/commandes-services',authenticateToken, authorizeRole('admin'), getClientsWithCommandesAndAssignations);

module.exports = clientsRouter;