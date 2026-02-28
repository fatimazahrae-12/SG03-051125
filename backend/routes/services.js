const express = require('express');
const servicesRouter = express.Router();

const { authenticateToken, authorizeRole } = require('../middlewares/index.js');
const { addService, getServices, updateService, deleteService } = require('../controllers/services.js');

servicesRouter.post('/', authenticateToken, authorizeRole('admin'), addService);
servicesRouter.get('/', authenticateToken, authorizeRole('admin'), getServices);
servicesRouter.put('/:id', authenticateToken, authorizeRole('admin'), updateService);
servicesRouter.delete('/:id', authenticateToken, authorizeRole('admin'), deleteService);

module.exports = servicesRouter;
