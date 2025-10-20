const db = require('../config/db');

class MaintenanceRequest {
    // Create a new maintenance request
    static create(requestData) {
        const {
            property_id,
            tenant_id,
            title,
            description,
            category,
            priority,
            images
        } = requestData;
        
        const stmt = db.prepare(`
            INSERT INTO maintenance_requests (
                property_id, tenant_id, title, description,
                category, priority, images
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            property_id,
            tenant_id,
            title,
            description,
            category,
            priority || 'medium',
            images ? JSON.stringify(images) : null
        );
        
        return this.findById(result.lastInsertRowid);
    }
    
    // Get all maintenance requests with filters
    static getAll(filters = {}) {
        let query = `
            SELECT 
                m.*,
                p.title as property_title,
                p.address as property_address,
                p.owner_id,
                t.name as tenant_name,
                t.email as tenant_email,
                o.name as owner_name,
                o.email as owner_email
            FROM maintenance_requests m
            LEFT JOIN properties p ON m.property_id = p.id
            LEFT JOIN users t ON m.tenant_id = t.id
            LEFT JOIN users o ON p.owner_id = o.id
            WHERE 1=1
        `;
        
        const params = [];
        
        // Apply filters
        if (filters.property_id) {
            query += ' AND m.property_id = ?';
            params.push(filters.property_id);
        }
        
        if (filters.tenant_id) {
            query += ' AND m.tenant_id = ?';
            params.push(filters.tenant_id);
        }
        
        if (filters.owner_id) {
            query += ' AND p.owner_id = ?';
            params.push(filters.owner_id);
        }
        
        if (filters.status) {
            query += ' AND m.status = ?';
            params.push(filters.status);
        }
        
        if (filters.priority) {
            query += ' AND m.priority = ?';
            params.push(filters.priority);
        }
        
        if (filters.category) {
            query += ' AND m.category = ?';
            params.push(filters.category);
        }
        
        query += ' ORDER BY m.created_at DESC';
        
        const stmt = db.prepare(query);
        const requests = stmt.all(...params);
        
        // Parse JSON fields
        return requests.map(request => ({
            ...request,
            images: request.images ? JSON.parse(request.images) : []
        }));
    }
    
    // Get request by ID
    static findById(id) {
        const stmt = db.prepare(`
            SELECT 
                m.*,
                p.title as property_title,
                p.address as property_address,
                p.city as property_city,
                p.owner_id,
                t.name as tenant_name,
                t.email as tenant_email,
                t.phone as tenant_phone,
                o.name as owner_name,
                o.email as owner_email,
                o.phone as owner_phone
            FROM maintenance_requests m
            LEFT JOIN properties p ON m.property_id = p.id
            LEFT JOIN users t ON m.tenant_id = t.id
            LEFT JOIN users o ON p.owner_id = o.id
            WHERE m.id = ?
        `);
        
        const request = stmt.get(id);
        
        if (!request) return null;
        
        return {
            ...request,
            images: request.images ? JSON.parse(request.images) : []
        };
    }
    
    // Get requests by tenant ID
    static findByTenantId(tenantId) {
        const stmt = db.prepare(`
            SELECT m.*, p.title as property_title, p.address as property_address
            FROM maintenance_requests m
            LEFT JOIN properties p ON m.property_id = p.id
            WHERE m.tenant_id = ?
            ORDER BY m.created_at DESC
        `);
        
        const requests = stmt.all(tenantId);
        
        return requests.map(request => ({
            ...request,
            images: request.images ? JSON.parse(request.images) : []
        }));
    }
    
    // Get requests by owner ID (all requests for their properties)
    static findByOwnerId(ownerId) {
        const stmt = db.prepare(`
            SELECT 
                m.*,
                p.title as property_title,
                p.address as property_address,
                t.name as tenant_name,
                t.email as tenant_email,
                t.phone as tenant_phone
            FROM maintenance_requests m
            LEFT JOIN properties p ON m.property_id = p.id
            LEFT JOIN users t ON m.tenant_id = t.id
            WHERE p.owner_id = ?
            ORDER BY m.created_at DESC
        `);
        
        const requests = stmt.all(ownerId);
        
        return requests.map(request => ({
            ...request,
            images: request.images ? JSON.parse(request.images) : []
        }));
    }
    
    // Update request status
    static updateStatus(id, status) {
        const stmt = db.prepare(`
            UPDATE maintenance_requests 
            SET status = ?,
                resolved_at = CASE WHEN ? = 'completed' THEN CURRENT_TIMESTAMP ELSE NULL END,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        stmt.run(status, status, id);
        return this.findById(id);
    }
    
    // Update request details
    static update(id, requestData) {
        const { title, description, category, priority, status, images } = requestData;
        
        const stmt = db.prepare(`
            UPDATE maintenance_requests 
            SET title = ?, description = ?, category = ?, priority = ?,
                status = ?, images = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        stmt.run(
            title,
            description,
            category,
            priority,
            status,
            images ? JSON.stringify(images) : null,
            id
        );
        
        return this.findById(id);
    }
    
    // Delete request
    static delete(id) {
        const stmt = db.prepare('DELETE FROM maintenance_requests WHERE id = ?');
        return stmt.run(id);
    }
    
    // Check if user is tenant who created request
    static isTenantRequest(requestId, userId) {
        const stmt = db.prepare('SELECT tenant_id FROM maintenance_requests WHERE id = ?');
        const request = stmt.get(requestId);
        return request && request.tenant_id === userId;
    }
    
    // Check if user is owner of the property
    static isOwnerProperty(requestId, userId) {
        const stmt = db.prepare(`
            SELECT p.owner_id 
            FROM maintenance_requests m
            LEFT JOIN properties p ON m.property_id = p.id
            WHERE m.id = ?
        `);
        const request = stmt.get(requestId);
        return request && request.owner_id === userId;
    }
}

module.exports = MaintenanceRequest;
