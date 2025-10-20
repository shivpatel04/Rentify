const MaintenanceRequest = require('../models/MaintenanceRequest');
const Property = require('../models/Property');

// @desc    Create new maintenance request
// @route   POST /api/maintenance
// @access  Private (tenants only)
exports.createRequest = (req, res) => {
    try {
        const { property_id } = req.body;
        
        // Verify property exists
        const property = Property.findById(property_id);
        if (!property) {
            return res.status(404).json({
                success: false,
                message: 'Property not found'
            });
        }
        
        const requestData = {
            ...req.body,
            tenant_id: req.user.userId
        };
        
        const maintenanceRequest = MaintenanceRequest.create(requestData);
        
        res.status(201).json({
            success: true,
            message: 'Maintenance request created successfully',
            data: { request: maintenanceRequest }
        });
    } catch (error) {
        console.error('Create maintenance request error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating maintenance request',
            error: error.message
        });
    }
};

// @desc    Get all maintenance requests (filtered by role)
// @route   GET /api/maintenance
// @access  Private
exports.getAllRequests = (req, res) => {
    try {
        const filters = {};
        
        // Role-based filtering
        if (req.user.role === 'tenant') {
            // Tenants see only their requests
            filters.tenant_id = req.user.userId;
        } else if (req.user.role === 'owner') {
            // Owners see requests for their properties
            filters.owner_id = req.user.userId;
        }
        // Admins see all requests (no filter)
        
        // Apply query filters
        if (req.query.status) filters.status = req.query.status;
        if (req.query.priority) filters.priority = req.query.priority;
        if (req.query.category) filters.category = req.query.category;
        if (req.query.property_id) filters.property_id = req.query.property_id;
        
        const requests = MaintenanceRequest.getAll(filters);
        
        res.status(200).json({
            success: true,
            count: requests.length,
            data: { requests }
        });
    } catch (error) {
        console.error('Get maintenance requests error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching maintenance requests',
            error: error.message
        });
    }
};

// @desc    Get single maintenance request
// @route   GET /api/maintenance/:id
// @access  Private (tenant who created or owner of property)
exports.getRequestById = (req, res) => {
    try {
        const request = MaintenanceRequest.findById(req.params.id);
        
        if (!request) {
            return res.status(404).json({
                success: false,
                message: 'Maintenance request not found'
            });
        }
        
        // Authorization check
        const isTenant = MaintenanceRequest.isTenantRequest(req.params.id, req.user.userId);
        const isOwner = MaintenanceRequest.isOwnerProperty(req.params.id, req.user.userId);
        const isAdmin = req.user.role === 'admin';
        
        if (!isTenant && !isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this request'
            });
        }
        
        res.status(200).json({
            success: true,
            data: { request }
        });
    } catch (error) {
        console.error('Get maintenance request error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching maintenance request',
            error: error.message
        });
    }
};

// @desc    Update maintenance request status
// @route   PATCH /api/maintenance/:id/status
// @access  Private (owners and admins only)
exports.updateStatus = (req, res) => {
    try {
        const { status } = req.body;
        const requestId = req.params.id;
        
        // Check if request exists
        const existingRequest = MaintenanceRequest.findById(requestId);
        if (!existingRequest) {
            return res.status(404).json({
                success: false,
                message: 'Maintenance request not found'
            });
        }
        
        // Authorization check (only owner or admin)
        const isOwner = MaintenanceRequest.isOwnerProperty(requestId, req.user.userId);
        const isAdmin = req.user.role === 'admin';
        
        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Only property owners can update request status'
            });
        }
        
        // Validate status
        const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be: pending, in_progress, completed, or cancelled'
            });
        }
        
        const updatedRequest = MaintenanceRequest.updateStatus(requestId, status);
        
        res.status(200).json({
            success: true,
            message: 'Status updated successfully',
            data: { request: updatedRequest }
        });
    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating status',
            error: error.message
        });
    }
};

// @desc    Update maintenance request details
// @route   PUT /api/maintenance/:id
// @access  Private (tenant who created or owner)
exports.updateRequest = (req, res) => {
    try {
        const requestId = req.params.id;
        
        const existingRequest = MaintenanceRequest.findById(requestId);
        if (!existingRequest) {
            return res.status(404).json({
                success: false,
                message: 'Maintenance request not found'
            });
        }
        
        // Authorization check
        const isTenant = MaintenanceRequest.isTenantRequest(requestId, req.user.userId);
        const isOwner = MaintenanceRequest.isOwnerProperty(requestId, req.user.userId);
        const isAdmin = req.user.role === 'admin';
        
        if (!isTenant && !isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this request'
            });
        }
        
        const updatedRequest = MaintenanceRequest.update(requestId, req.body);
        
        res.status(200).json({
            success: true,
            message: 'Request updated successfully',
            data: { request: updatedRequest }
        });
    } catch (error) {
        console.error('Update request error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating request',
            error: error.message
        });
    }
};

// @desc    Delete maintenance request
// @route   DELETE /api/maintenance/:id
// @access  Private (tenant who created or admin)
exports.deleteRequest = (req, res) => {
    try {
        const requestId = req.params.id;
        
        const request = MaintenanceRequest.findById(requestId);
        if (!request) {
            return res.status(404).json({
                success: false,
                message: 'Maintenance request not found'
            });
        }
        
        // Authorization check
        const isTenant = MaintenanceRequest.isTenantRequest(requestId, req.user.userId);
        const isAdmin = req.user.role === 'admin';
        
        if (!isTenant && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this request'
            });
        }
        
        MaintenanceRequest.delete(requestId);
        
        res.status(200).json({
            success: true,
            message: 'Maintenance request deleted successfully'
        });
    } catch (error) {
        console.error('Delete request error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting request',
            error: error.message
        });
    }
};

// @desc    Get my maintenance requests (tenant view)
// @route   GET /api/maintenance/my-requests
// @access  Private (tenants only)
exports.getMyRequests = (req, res) => {
    try {
        const requests = MaintenanceRequest.findByTenantId(req.user.userId);
        
        res.status(200).json({
            success: true,
            count: requests.length,
            data: { requests }
        });
    } catch (error) {
        console.error('Get my requests error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching requests',
            error: error.message
        });
    }
};

// @desc    Get maintenance requests for owner's properties
// @route   GET /api/maintenance/owner-requests
// @access  Private (owners only)
exports.getOwnerRequests = (req, res) => {
    try {
        const requests = MaintenanceRequest.findByOwnerId(req.user.userId);
        
        res.status(200).json({
            success: true,
            count: requests.length,
            data: { requests }
        });
    } catch (error) {
        console.error('Get owner requests error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching requests',
            error: error.message
        });
    }
};
