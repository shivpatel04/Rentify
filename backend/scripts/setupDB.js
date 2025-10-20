const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '../rentify.db'));
db.pragma('foreign_keys = ON');

// Create all tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    phone TEXT,
    role TEXT CHECK(role IN ('owner','tenant','admin')) DEFAULT 'tenant',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS properties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    zipcode TEXT NOT NULL,
    property_type TEXT CHECK(property_type IN ('apartment','house','condo','studio')),
    bedrooms INTEGER NOT NULL,
    bathrooms REAL NOT NULL,
    area_sqft INTEGER NOT NULL,
    rent_amount REAL NOT NULL,
    deposit_amount REAL,
    is_available INTEGER DEFAULT 1,
    amenities TEXT,
    images TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS maintenance_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    property_id INTEGER NOT NULL,
    tenant_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT CHECK(category IN ('plumbing','electrical','hvac','appliance','structural','other')),
    priority TEXT CHECK(priority IN ('low','medium','high','urgent')) DEFAULT 'medium',
    status TEXT CHECK(status IN ('pending','in_progress','completed','cancelled')) DEFAULT 'pending',
    images TEXT,
    resolved_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    FOREIGN KEY (tenant_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

console.log('✅ Database created successfully!');
db.close();
