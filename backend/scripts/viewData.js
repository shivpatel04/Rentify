const db = require('../config/db');

console.log('\n=== USERS ===');
const users = db.prepare('SELECT id, name, email, role FROM users').all();
console.table(users);

console.log('\n=== PROPERTIES ===');
const properties = db.prepare('SELECT id, title, city, rent_amount, owner_id FROM properties').all();
console.table(properties);

console.log('\n=== BOOKINGS ===');
const bookings = db.prepare('SELECT id, property_id, tenant_id, status, move_in_date FROM bookings').all();
console.table(bookings);

console.log('\n=== MAINTENANCE REQUESTS ===');
const requests = db.prepare('SELECT id, title, category, status, priority FROM maintenance_requests').all();
console.table(requests);
