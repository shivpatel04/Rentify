const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const authenticateToken = require('../middleware/auth');
const checkRole = require('../middleware/roleCheck');

// All routes require authentication
router.use(authenticateToken);

// Tenant routes
router.post('/', checkRole('tenant'), bookingController.createBooking);
router.get('/my-bookings', checkRole('tenant'), bookingController.getMyBookings);
router.delete('/:id', checkRole('tenant'), bookingController.cancelBooking);

// Owner routes
router.get('/owner-bookings', checkRole('owner'), bookingController.getOwnerBookings);
router.patch('/:id/status', checkRole('owner', 'admin'), bookingController.updateBookingStatus);

// Shared routes
router.get('/:id', bookingController.getBookingById);

module.exports = router;
