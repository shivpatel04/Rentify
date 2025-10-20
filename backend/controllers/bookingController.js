const Booking = require('../models/Booking');
const Property = require('../models/Property');

// @desc    Create booking request
// @route   POST /api/bookings
// @access  Private (tenants only)
exports.createBooking = (req, res) => {
    try {
        const { property_id, move_in_date, lease_duration, message } = req.body;
        const tenant_id = req.user.userId;
        
        // Check if property exists
        const property = Property.findById(property_id);
        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }
        
        // Check if property is available
        if (!property.is_available) {
            return res.status(400).json({
                success: false,
                message: 'Property is not available for booking'
            });
        }
        
        // Check if tenant already has active booking for this property
        const existingBooking = Booking.hasActiveBooking(property_id, tenant_id);
        if (existingBooking) {
            return res.status(400).json({
                success: false,
                message: 'You already have a pending or approved booking for this property'
            });
        }
        
        // Create booking
        const booking = Booking.create({
            property_id,
            tenant_id,
            owner_id: property.owner_id,
            move_in_date,
            lease_duration,
            message
        });
        
        res.status(201).json({
            success: true,
            message: 'Booking request submitted successfully',
            data: { booking }
        });
    } catch (error) {
        console.error('Create booking error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating booking',
            error: error.message
        });
    }
};

// @desc    Get my bookings (tenant)
// @route   GET /api/bookings/my-bookings
// @access  Private (tenants only)
exports.getMyBookings = (req, res) => {
    try {
        const bookings = Booking.findByTenantId(req.user.userId);
        
        res.status(200).json({
            success: true,
            count: bookings.length,
            data: { bookings }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching bookings',
            error: error.message
        });
    }
};

// @desc    Get booking requests for owner's properties
// @route   GET /api/bookings/owner-bookings
// @access  Private (owners only)
exports.getOwnerBookings = (req, res) => {
    try {
        const bookings = Booking.findByOwnerId(req.user.userId);
        
        res.status(200).json({
            success: true,
            count: bookings.length,
            data: { bookings }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching bookings',
            error: error.message
        });
    }
};

// @desc    Get booking by ID
// @route   GET /api/bookings/:id
// @access  Private
exports.getBookingById = (req, res) => {
    try {
        const booking = Booking.findById(req.params.id);
        
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }
        
        // Check authorization
        if (booking.tenant_id !== req.user.userId && 
            booking.owner_id !== req.user.userId && 
            req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this booking'
            });
        }
        
        res.status(200).json({
            success: true,
            data: { booking }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching booking',
            error: error.message
        });
    }
};

// @desc    Update booking status (approve/reject)
// @route   PATCH /api/bookings/:id/status
// @access  Private (owners only)
exports.updateBookingStatus = (req, res) => {
    try {
        const { status } = req.body;
        const bookingId = req.params.id;
        
        const booking = Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }
        
        // Check if user is the owner
        if (booking.owner_id !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Only property owner can update booking status'
            });
        }
        
        // Validate status
        const validStatuses = ['pending', 'approved', 'rejected', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }
        
        const updatedBooking = Booking.updateStatus(bookingId, status);
        
        res.status(200).json({
            success: true,
            message: 'Booking status updated successfully',
            data: { booking: updatedBooking }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating booking status',
            error: error.message
        });
    }
};

// @desc    Cancel booking
// @route   DELETE /api/bookings/:id
// @access  Private (tenant who created)
exports.cancelBooking = (req, res) => {
    try {
        const bookingId = req.params.id;
        const booking = Booking.findById(bookingId);
        
        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }
        
        // Check if user is the tenant
        if (booking.tenant_id !== req.user.userId) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to cancel this booking'
            });
        }
        
        // Can only cancel pending bookings
        if (booking.status !== 'pending') {
            return res.status(400).json({
                success: false,
                message: 'Can only cancel pending bookings'
            });
        }
        
        Booking.updateStatus(bookingId, 'cancelled');
        
        res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error cancelling booking',
            error: error.message
        });
    }
};
