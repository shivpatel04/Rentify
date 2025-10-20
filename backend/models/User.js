const db = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
    // Create a new user
    static async create(userData) {
        const { name, email, password, phone, role } = userData;
        
        // Hash password with 10 salt rounds
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const stmt = db.prepare(`
            INSERT INTO users (name, email, password, phone, role)
            VALUES (?, ?, ?, ?, ?)
        `);
        
        const result = stmt.run(name, email, hashedPassword, phone, role || 'tenant');
        
        return {
            id: result.lastInsertRowid,
            name,
            email,
            role: role || 'tenant'
        };
    }
    
    // Find user by email
    static findByEmail(email) {
        const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
        return stmt.get(email);
    }
    
    // Find user by ID
    static findById(id) {
        const stmt = db.prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?');
        return stmt.get(id);
    }
    
    // Compare password
    static async comparePassword(plainPassword, hashedPassword) {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }
    
    // Get all users (admin only)
    static getAll() {
        const stmt = db.prepare('SELECT id, name, email, phone, role, created_at FROM users');
        return stmt.all();
    }
    
    // Update user
    static update(id, userData) {
        const { name, phone } = userData;
        const stmt = db.prepare(`
            UPDATE users 
            SET name = ?, phone = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        stmt.run(name, phone, id);
        return this.findById(id);
    }
    
    // Delete user
    static delete(id) {
        const stmt = db.prepare('DELETE FROM users WHERE id = ?');
        return stmt.run(id);
    }
}

module.exports = User;
