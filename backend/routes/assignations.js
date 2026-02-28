const express = require('express');
const assignationsRouter = express.Router();

const { authenticateToken, authorizeRole } = require('../middlewares/index.js');
const { addAssignation, deleteAssignation, updateAssignStatus, markReadAssignation, getTasksByMember } = require('../controllers/assignations.js');

assignationsRouter.post('/',authenticateToken, authorizeRole('admin'), addAssignation);
assignationsRouter.delete('/:id',authenticateToken, authorizeRole('admin'), deleteAssignation);
assignationsRouter.patch('/:assignationId/collaborateur/:membreId',authenticateToken, authorizeRole('admin','membre'), updateAssignStatus);
assignationsRouter.patch('/:assignId/mark-read/:collabId', authenticateToken, authorizeRole('membre'), markReadAssignation);
assignationsRouter.get('/tasks-by-member', authenticateToken, authorizeRole('admin'), getTasksByMember);

module.exports = assignationsRouter;