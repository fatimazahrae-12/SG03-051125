const express = require('express');
const adminRouter = express.Router();

const { authenticateToken, authorizeRole } = require('../middlewares/index.js');
const { AddAdmin, updateAdmin, deleteAdmin, getAdmins } = require('../controllers/admins.js');

adminRouter.post('/', authenticateToken, authorizeRole('admin'), AddAdmin);
adminRouter.put('/:id', authenticateToken, authorizeRole('admin'), updateAdmin);
adminRouter.delete('/:id', authenticateToken, authorizeRole('admin'), deleteAdmin);
adminRouter.get('/', authenticateToken, authorizeRole('admin'), getAdmins);

module.exports = adminRouter;