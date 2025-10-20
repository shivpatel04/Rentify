const db = require('../config/db');

class Property {
    // Create a new property (owners only)
    static create(propertyData) {
        const {
            owner_id,
            title,
            description,
            address,
            city,
            state,
            zipcode,
            property_type,
            bedrooms,
            bathrooms,
            area_sqft,
            rent_amount,
            deposit_amount,
            amenities,
            images
        } = propertyData;
        
        const stmt = db.prepare(`
            INSERT INTO properties (
                owner_id, title, description, address, city, state, zipcode,
                property_type, bedrooms, bathrooms, area_sqft, rent_amount,
                deposit_amount, amenities, images
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(
            owner_id,
            title,
            description,
            address,
            city,
            state,
            zipcode,
            property_type,
            bedrooms,
            bathrooms,
            area_sqft,
            rent_amount,
            deposit_amount || null,
            amenities ? JSON.stringify(amenities) : null,
            images ? JSON.stringify(images) : null
        );
        
        return this.findById(result.lastInsertRowid);
    }
    
    // Get all properties with filters
static getAll(filters = {}) {
    let query = `
        SELECT p.*, u.name as owner_name, u.email as owner_email
        FROM properties p
        LEFT JOIN users u ON p.owner_id = u.id
        WHERE 1=1
    `;
    
    const params = [];
    
    // Apply filters - only if explicitly provided
    if (filters.city) {
        query += ' AND p.city LIKE ?';
        params.push(`%${filters.city}%`);
    }
    
    if (filters.property_type) {
        query += ' AND p.property_type = ?';
        params.push(filters.property_type);
    }
    
    if (filters.min_rent) {
        query += ' AND p.rent_amount >= ?';
        params.push(Number(filters.min_rent));
    }
    
    if (filters.max_rent) {
        query += ' AND p.rent_amount <= ?';
        params.push(Number(filters.max_rent));
    }
    
    if (filters.bedrooms) {
        query += ' AND p.bedrooms >= ?';
        params.push(Number(filters.bedrooms));
    }
    
    // IMPORTANT: Only filter is_available if explicitly passed as a query param
    // Don't filter if undefined
    if (filters.is_available === true || filters.is_available === false) {
        query += ' AND p.is_available = ?';
        params.push(filters.is_available ? 1 : 0);
    }
    
    query += ' ORDER BY p.created_at DESC';
    
    console.log('Query:', query);
    console.log('Params:', params);
    
    const stmt = db.prepare(query);
    const properties = stmt.all(...params);
    
    console.log('Found properties from DB:', properties.length);
    
    // Parse JSON fields
    return properties.map(property => ({
        ...property,
        amenities: property.amenities ? JSON.parse(property.amenities) : [],
        images: property.images ? JSON.parse(property.images) : [],
        is_available: property.is_available === 1
    }));
}

    
    // Get property by ID
    static findById(id) {
        const stmt = db.prepare(`
            SELECT p.*, u.name as owner_name, u.email as owner_email, u.phone as owner_phone
            FROM properties p
            LEFT JOIN users u ON p.owner_id = u.id
            WHERE p.id = ?
        `);
        
        const property = stmt.get(id);
        
        if (!property) return null;
        
        // Parse JSON fields
        return {
            ...property,
            amenities: property.amenities ? JSON.parse(property.amenities) : [],
            images: property.images ? JSON.parse(property.images) : []
        };
    }
    
    // Get properties by owner ID
    static findByOwnerId(ownerId) {
        const stmt = db.prepare(`
            SELECT * FROM properties
            WHERE owner_id = ?
            ORDER BY created_at DESC
        `);
        
        const properties = stmt.all(ownerId);
        
        return properties.map(property => ({
            ...property,
            amenities: property.amenities ? JSON.parse(property.amenities) : [],
            images: property.images ? JSON.parse(property.images) : []
        }));
    }
    
    // Update property
    static update(id, propertyData) {
        const {
            title,
            description,
            address,
            city,
            state,
            zipcode,
            property_type,
            bedrooms,
            bathrooms,
            area_sqft,
            rent_amount,
            deposit_amount,
            is_available,
            amenities,
            images
        } = propertyData;
        
        const stmt = db.prepare(`
            UPDATE properties 
            SET title = ?, description = ?, address = ?, city = ?, state = ?,
                zipcode = ?, property_type = ?, bedrooms = ?, bathrooms = ?,
                area_sqft = ?, rent_amount = ?, deposit_amount = ?, 
                is_available = ?, amenities = ?, images = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        stmt.run(
            title,
            description,
            address,
            city,
            state,
            zipcode,
            property_type,
            bedrooms,
            bathrooms,
            area_sqft,
            rent_amount,
            deposit_amount,
            is_available !== undefined ? (is_available ? 1 : 0) : 1,
            amenities ? JSON.stringify(amenities) : null,
            images ? JSON.stringify(images) : null,
            id
        );
        
        return this.findById(id);
    }
    
    // Delete property
    static delete(id) {
        const stmt = db.prepare('DELETE FROM properties WHERE id = ?');
        return stmt.run(id);
    }
    
    // Check if user owns property
    static isOwner(propertyId, userId) {
        const stmt = db.prepare('SELECT owner_id FROM properties WHERE id = ?');
        const property = stmt.get(propertyId);
        return property && property.owner_id === userId;
    }
}

module.exports = Property;
