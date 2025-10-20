const Property = require('../models/Property');

// @desc    Create new property
// @route   POST /api/properties
// @access  Private (owners only)
exports.createProperty = (req, res) => {
    try {
        const propertyData = {
            ...req.body,
            owner_id: req.user.userId  // From JWT token
        };
        
        const property = Property.create(propertyData);
        
        res.status(201).json({
            success: true,
            message: 'Property created successfully',
            data: { property }
        });
    } catch (error) {
        console.error('Create property error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating property',
            error: error.message
        });
    }
};

// @desc    Get all properties with filters
// @route   GET /api/properties
// @access  Public
exports.getAllProperties = (req, res) => {
    try {
        console.log('=== GET ALL PROPERTIES ===');
        console.log('Query params:', req.query);
        
        const filters = {};
        
        // Only add filters if they exist in query params
        if (req.query.city) filters.city = req.query.city;
        if (req.query.property_type) filters.property_type = req.query.property_type;
        if (req.query.min_rent) filters.min_rent = req.query.min_rent;
        if (req.query.max_rent) filters.max_rent = req.query.max_rent;
        if (req.query.bedrooms) filters.bedrooms = req.query.bedrooms;
        
        // IMPORTANT: Only set is_available if explicitly in query
        if (req.query.is_available !== undefined) {
            filters.is_available = req.query.is_available === 'true';
        }
        
        console.log('Filters applied:', filters);
        
        const properties = Property.getAll(filters);
        
        console.log('Returning properties:', properties.length);
        
        res.status(200).json({
            success: true,
            count: properties.length,
            data: { properties }
        });
    } catch (error) {
        console.error('❌ Get properties error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching properties',
            error: error.message
        });
    }
};


// @desc    Get single property by ID
// @route   GET /api/properties/:id
// @access  Public
exports.getPropertyById = (req, res) => {
    try {
        const property = Property.findById(req.params.id);
        
        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }
        
        res.status(200).json({
            success: true,
            data: { property }
        });
    } catch (error) {
        console.error('Get property error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching property',
            error: error.message
        });
    }
};

// @desc    Get properties by owner
// @route   GET /api/properties/my-properties
// @access  Private (owners only)
exports.getMyProperties = (req, res) => {
    try {
        const properties = Property.findByOwnerId(req.user.userId);
        
        res.status(200).json({
            success: true,
            count: properties.length,
            data: { properties }
        });
    } catch (error) {
        console.error('Get my properties error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching properties',
            error: error.message
        });
    }
};

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private (owner of property only)
exports.updateProperty = (req, res) => {
    try {
        const propertyId = req.params.id;
        
        // Check if property exists
        const existingProperty = Property.findById(propertyId);
        if (!existingProperty) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }
        
        // Check ownership
        if (!Property.isOwner(propertyId, req.user.userId) && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this property'
            });
        }
        
        const property = Property.update(propertyId, req.body);
        
        res.status(200).json({
            success: true,
            message: 'Property updated successfully',
            data: { property }
        });
    } catch (error) {
        console.error('Update property error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating property',
            error: error.message
        });
    }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private (owner of property only)
exports.deleteProperty = (req, res) => {
    try {
        const propertyId = req.params.id;
        
        // Check if property exists
        const property = Property.findById(propertyId);
        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }
        
        // Check ownership
        if (!Property.isOwner(propertyId, req.user.userId) && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this property'
            });
        }
        
        Property.delete(propertyId);
        
        res.status(200).json({
            success: true,
            message: 'Property deleted successfully'
        });
    } catch (error) {
        console.error('Delete property error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting property',
            error: error.message
        });
    }
};
