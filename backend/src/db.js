const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Could not connect to database', err);
  } else {
    console.log('Connected to SQLite database');
  }
});

db.serialize(() => {
  // Labor Rates Table
  db.run(`CREATE TABLE IF NOT EXISTS labor_rates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    unit TEXT NOT NULL,
    rate REAL NOT NULL,
    category TEXT
  )`);

  // Default Labor Rates (Gujarat 2024-2025)
  const defaultRates = [
    ['Kitchen Furniture (Modular)', 'sq.ft', 1800, 'Kitchen'],
    ['Living Room Furniture (TV Unit/Cabinet)', 'sq.ft', 1500, 'Living Room'],
    ['POP Sheet False Ceiling', 'sq.ft', 110, 'Ceiling'],
    ['Cement Sheet Work', 'sq.ft', 160, 'Civil'],
    ['Carpentry (Hinged Wardrobe)', 'sq.ft', 1400, 'Furniture'],
    ['Carpentry (Sliding Wardrobe)', 'sq.ft', 1800, 'Furniture'],
    ['Painting (Premium Emulsion)', 'sq.ft', 24, 'Finishing'],
    ['Painting (Royale/Lustre)', 'sq.ft', 45, 'Finishing'],
    ['False Ceiling (Gypsum)', 'sq.ft', 95, 'Interior'],
    ['Electrical Point Wiring', 'point', 300, 'Services'],
    ['Plumbing (Full Kitchen)', 'lump sum', 8500, 'Services']
  ];

  const checkStmt = db.prepare("SELECT count(*) as count FROM labor_rates");
  checkStmt.get((err, row) => {
    if (row && row.count === 0) {
      const stmt = db.prepare("INSERT INTO labor_rates (name, unit, rate, category) VALUES (?, ?, ?, ?)");
      defaultRates.forEach(rate => stmt.run(rate));
      stmt.finalize();
    }
  });

  // Quotations Table
  db.run(`CREATE TABLE IF NOT EXISTS quotations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_name TEXT NOT NULL,
    project_name TEXT,
    total_amount REAL,
    status TEXT DEFAULT 'draft',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Quote Items Table
  db.run(`CREATE TABLE IF NOT EXISTS quote_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quote_id INTEGER,
    room_name TEXT,
    item_name TEXT,
    description TEXT,
    quantity REAL,
    unit TEXT,
    rate REAL,
    amount REAL,
    FOREIGN KEY(quote_id) REFERENCES quotations(id)
  )`);

  // Portfolio Projects Table - Comprehensive Schema
  db.run(`CREATE TABLE IF NOT EXISTS portfolio_projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    image_url TEXT NOT NULL,
    status TEXT DEFAULT 'Completed',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Force add status column if it somehow missed being created (safe fallback)
  db.run("ALTER TABLE portfolio_projects ADD COLUMN status TEXT DEFAULT 'Completed'", (err) => {
    // Column already exists or table doesn't exist yet, ignore
  });

  // Default Seeding for Portfolio
  const checkPortfolio = db.prepare("SELECT count(*) as count FROM portfolio_projects");
  checkPortfolio.get((err, row) => {
    if (row && row.count === 0) {
      const stmt = db.prepare("INSERT INTO portfolio_projects (title, category, image_url, status) VALUES (?, ?, ?, ?)");
      const projects = [
        ['Modern Modular Kitchen', 'Kitchen', 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&q=80&w=800', 'Completed'],
        ['Royal Walnut Living Set', 'Living Room', 'https://images.unsplash.com/photo-1583847268964-b28dc2f51ac9?auto=format&fit=crop&q=80&w=800', 'Completed'],
        ['Compact Sliding Wardrobe', 'Bedroom', 'https://images.unsplash.com/photo-1595428774223-ef04a0cb99d2?auto=format&fit=crop&q=80&w=800', 'Completed'],
        ['Brushed Brass TV Unit', 'Living Room', 'https://images.unsplash.com/photo-1603511112474-06775f0a38f3?auto=format&fit=crop&q=80&w=800', 'Completed'],
        ['Work Site: 4BHK Villa', 'Bedroom', 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&q=80&w=800', 'Ongoing'],
        ['Lustre Finish Kitchen', 'Kitchen', 'https://images.unsplash.com/photo-1556909214-31e845b682fd?auto=format&fit=crop&q=80&w=800', 'Completed']
      ];
      projects.forEach(p => stmt.run(p));
      stmt.finalize();
    }
  });
});

module.exports = db;
