const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authenticateToken = require('../middleware/auth');
const { signupValidation, loginValidation, validate } = require('../utils/validation');

// Public routes
router.post('/signup', signupValidation, validate, authController.signup);
router.post('/login', loginValidation, validate, authController.login);

// Protected routes
router.get('/me', authenticateToken, authController.getProfile);

module.exports = router;
