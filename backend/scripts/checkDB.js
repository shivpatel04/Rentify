const db = require('../config/db');

console.log('=== Checking Database ===\n');

// Check all tables
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log('Tables:', tables);

// Check users
const users = db.prepare('SELECT id, name, email, role FROM users').all();
console.log('\nUsers:', users);

// Check properties
const properties = db.prepare('SELECT * FROM properties').all();
console.log('\nProperties:', properties);

console.log('\n=== Total Properties:', properties.length);
