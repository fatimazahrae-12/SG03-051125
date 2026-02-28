const express = require('express');
const membresRouter = express.Router();

const { authenticateToken, authorizeRole } = require('../middlewares/index.js');
const {addMember, getMembers, updateMember, deleteMember, getMember} = require('../controllers/membres.js');

membresRouter.post('/',authenticateToken, authorizeRole('admin'), addMember);
membresRouter.get('/',authenticateToken, authorizeRole('admin'), getMembers);
membresRouter.put('/:id',authenticateToken, authorizeRole('admin','membre'), updateMember);
membresRouter.delete('/:id',authenticateToken, authorizeRole('admin'), deleteMember);
membresRouter.get('/:id',authenticateToken, authorizeRole('admin','membre'), getMember);

module.exports = membresRouter;