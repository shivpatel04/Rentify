const express = require('express');
const router = express.Router();
const maintenanceController = require('../controllers/maintenanceController');
const authenticateToken = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

// All routes require authentication
router.use(authenticateToken);

// Tenant routes
router.post('/', checkRole('tenant'), maintenanceController.createRequest);
router.get('/my-requests', checkRole('tenant'), maintenanceController.getMyRequests);

// Owner routes
router.get('/owner-requests', checkRole('owner'), maintenanceController.getOwnerRequests);
router.patch('/:id/status', checkRole('owner', 'admin'), maintenanceController.updateStatus);

// Shared routes (tenant, owner, or admin)
router.get('/', maintenanceController.getAllRequests);
router.get('/:id', maintenanceController.getRequestById);
router.put('/:id', maintenanceController.updateRequest);
router.delete('/:id', maintenanceController.deleteRequest);

module.exports = router;
