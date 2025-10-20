const db = require('../config/db');

class Booking {
    // Create a new booking request
    static create(bookingData) {
        const {
            property_id,
            tenant_id,
            owner_id,
            move_in_date,
            lease_duration,
            message
        } = bookingData;
        
        const stmt = db.prepare(`
            INSERT INTO bookings (
                property_id, tenant_id, owner_id, move_in_date, 
                lease_duration, message
            ) VALUES (?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            property_id,
            tenant_id,
            owner_id,
            move_in_date,
            lease_duration,
            message
        );
        
        return this.findById(result.lastInsertRowid);
    }
    
    // Get booking by ID
    static findById(id) {
        const stmt = db.prepare(`
            SELECT 
                b.*,
                p.title as property_title,
                p.address as property_address,
                p.city as property_city,
                p.rent_amount,
                t.name as tenant_name,
                t.email as tenant_email,
                t.phone as tenant_phone,
                o.name as owner_name,
                o.email as owner_email
            FROM bookings b
            LEFT JOIN properties p ON b.property_id = p.id
            LEFT JOIN users t ON b.tenant_id = t.id
            LEFT JOIN users o ON b.owner_id = o.id
            WHERE b.id = ?
        `);
        
        return stmt.get(id);
    }
    
    // Get bookings by tenant ID
    static findByTenantId(tenantId) {
        const stmt = db.prepare(`
            SELECT 
                b.*,
                p.title as property_title,
                p.address as property_address,
                p.rent_amount,
                o.name as owner_name,
                o.email as owner_email
            FROM bookings b
            LEFT JOIN properties p ON b.property_id = p.id
            LEFT JOIN users o ON b.owner_id = o.id
            WHERE b.tenant_id = ?
            ORDER BY b.created_at DESC
        `);
        
        return stmt.all(tenantId);
    }
    
    // Get bookings by owner ID
    static findByOwnerId(ownerId) {
        const stmt = db.prepare(`
            SELECT 
                b.*,
                p.title as property_title,
                p.address as property_address,
                p.rent_amount,
                t.name as tenant_name,
                t.email as tenant_email,
                t.phone as tenant_phone
            FROM bookings b
            LEFT JOIN properties p ON b.property_id = p.id
            LEFT JOIN users t ON b.tenant_id = t.id
            WHERE b.owner_id = ?
            ORDER BY b.created_at DESC
        `);
        
        return stmt.all(ownerId);
    }
    
    // Check if tenant already has pending/approved booking for property
    static hasActiveBooking(propertyId, tenantId) {
        const stmt = db.prepare(`
            SELECT * FROM bookings 
            WHERE property_id = ? AND tenant_id = ? 
            AND status IN ('pending', 'approved')
        `);
        
        return stmt.get(propertyId, tenantId);
    }
    
    // Update booking status
    static updateStatus(id, status) {
        const stmt = db.prepare(`
            UPDATE bookings 
            SET status = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        stmt.run(status, id);
        return this.findById(id);
    }
    
    // Delete booking
    static delete(id) {
        const stmt = db.prepare('DELETE FROM bookings WHERE id = ?');
        return stmt.run(id);
    }
    
    // Get all bookings with filters
    static getAll(filters = {}) {
        let query = `
            SELECT 
                b.*,
                p.title as property_title,
                t.name as tenant_name,
                o.name as owner_name
            FROM bookings b
            LEFT JOIN properties p ON b.property_id = p.id
            LEFT JOIN users t ON b.tenant_id = t.id
            LEFT JOIN users o ON b.owner_id = o.id
            WHERE 1=1
        `;
        
        const params = [];
        
        if (filters.status) {
            query += ' AND b.status = ?';
            params.push(filters.status);
        }
        
        if (filters.property_id) {
            query += ' AND b.property_id = ?';
            params.push(filters.property_id);
        }
        
        query += ' ORDER BY b.created_at DESC';
        
        const stmt = db.prepare(query);
        return stmt.all(...params);
    }
}

module.exports = Booking;
