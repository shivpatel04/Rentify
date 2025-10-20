const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/propertyController');
const authenticateToken = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

// Public routes
router.get('/', propertyController.getAllProperties);
router.get('/:id', propertyController.getPropertyById);

// Protected routes (authentication required)
router.get('/my/properties', authenticateToken, checkRole('owner'), propertyController.getMyProperties);
router.post('/', authenticateToken, checkRole('owner', 'admin'), propertyController.createProperty);
router.put('/:id', authenticateToken, propertyController.updateProperty);
router.delete('/:id', authenticateToken, propertyController.deleteProperty);

module.exports = router;
