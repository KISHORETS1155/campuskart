const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const { open } = require("sqlite");

let db;

function mapId(row) {
  if (!row) return row;
  return { ...row, _id: row.id };
}

async function initDb() {
  if (db) return db;

  const dbFile = process.env.DB_FILE || path.join(__dirname, "../campuskart.sqlite");
  db = await open({
    filename: dbFile,
    driver: sqlite3.Database,
  });

  await db.exec("PRAGMA foreign_keys = ON;");

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      description TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      image TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS cart (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, product_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      total_price REAL NOT NULL,
      delivery_address TEXT,
      eta_minutes INTEGER DEFAULT 15,
      order_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );
  `);

  // Lightweight migration for existing databases created before delivery fields.
  const orderColumns = await db.all("PRAGMA table_info(orders)");
  const hasDeliveryAddress = orderColumns.some((c) => c.name === "delivery_address");
  const hasEtaMinutes = orderColumns.some((c) => c.name === "eta_minutes");

  if (!hasDeliveryAddress) {
    await db.exec("ALTER TABLE orders ADD COLUMN delivery_address TEXT");
  }
  if (!hasEtaMinutes) {
    await db.exec("ALTER TABLE orders ADD COLUMN eta_minutes INTEGER DEFAULT 15");
  }

  return db;
}

function getDb() {
  if (!db) throw new Error("Database is not initialized. Call initDb() first.");
  return db;
}

module.exports = { initDb, getDb, mapId };
