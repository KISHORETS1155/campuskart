const { getDb, mapId } = require("../db");
const productImageMap = {
  "engineering notebook": "NOTEBOOK.jpg",
  "exam highlighter set": "HIGHLIGHTER.jpg",
  "graph sheets pack": "GRAPH SHEET.jpg",
  "sticky notes combo": "STICKY NOTES.jpg",
  "blue gel pen pack": "BLUE GELL PEN.jpg",
  "exam pad": "EXAM PAD.jpeg",
  "file folder set": "FILE FOLDER SET.jpg",
  "scientific calculator": "SCIENTIFIC CALCULATOR.jpg",
  "usb pen drive 64gb": "PEN DRIVE 64GB.jpg",
  "wireless mouse": "MOUSE.jpg",
  "type-c charging cable": "TYP C CHARGER.jpg",
  "headphones": "HEAD PHONES.jpg",
  "mini bluetooth speaker": "MINI BT SPEAKER.jpg",
  "laptop backpack": "LAPTOP BAG.jpg",
  "sling utility bag": "SLING BAG.webp",
  "drawstring gym bag": "GYM BAG.jpg",
  "waterproof book bag": "WATER PROOF BAG.jpg",
  "water bottle": "WATER BOTTEL.jpg",
  "tiffin lunch box": "TIFFEN BOX.jpg",
  "compact umbrella": "UMBERLA.jpg",
  "id card holder": "ID CARD HOLDER.jpg",
  "timetable planner": "TO DO LIST.jpg",
  "attendance register": "Atendance_register.jpg",
  "lab coat": "LAB COATE.jpg",
  "lab record book": "LAB NOTE BOOK.webp",
  "safety gloves": "SAFTEY GLOVES.jpg",
  "mini desk lamp": "DESK LAMP.jpg",
  "bedside organizer": "BEAD SHEET ORGANISER.jpg",
  "extension board": "ESTENSION BOX.jpg"
};

const categoryImageMap = {
  "stationery": "STATIONERY.png",
  "electronics": "ELECTRONICS.png",
  "bags": "BAGS.png",
  "lifestyle": "LIFESTYLE.png",
  "campus essentials": "CAMPUS ESSENTIALS.png",
  "lab essentials": "LAB ESSENTIALS.png",
  "hostel": "LIFESTYLE.png"
};

function getProductImageUrl(name, category) {
  const n = (name || "").toLowerCase().trim();
  const c = (category || "").toLowerCase().trim();
  if (productImageMap[n]) return `/images/PRODUCTS/${productImageMap[n]}`;
  if (categoryImageMap[c]) return `/images/categories/${categoryImageMap[c]}`;
  return `/images/categories/STATIONERY.png`;
}

function validateProductPayload(body) {
  const name = String(body.name || "").trim();
  const category = String(body.category || "").trim();
  const description = String(body.description || "").trim();
  const image = getProductImageUrl(name, category);
  const price = Number(body.price);
  const stock = Number(body.stock);

  if (!name || !category || !description) {
    return { error: "Name, category and description are required" };
  }
  if (!Number.isFinite(price) || price < 0) {
    return { error: "Price must be a valid number" };
  }
  if (!Number.isInteger(stock) || stock < 0) {
    return { error: "Stock must be a valid whole number" };
  }

  return { value: { name, category, description, image, price, stock } };
}

exports.getProducts = async (req, res) => {
  try {
    const { category, search } = req.query;
    const db = getDb();

    const where = [];
    const params = [];

    if (category) {
      where.push("category = ?");
      params.push(category);
    }

    if (search) {
      where.push("name LIKE ?");
      params.push(`%${search}%`);
    }

    const sql = `SELECT * FROM products ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY id DESC`;
    const rows = await db.all(sql, params);

    res.json(rows.map(mapId));
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch products", error: error.message });
  }
};

exports.getProductById = async (req, res) => {
  try {
    const db = getDb();
    const row = await db.get("SELECT * FROM products WHERE id = ?", [req.params.id]);
    if (!row) return res.status(404).json({ message: "Product not found" });
    res.json(mapId(row));
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch product", error: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { error, value } = validateProductPayload(req.body);
    if (error) return res.status(400).json({ message: error });

    const { name, category, price, description, stock, image } = value;
    const db = getDb();

    const result = await db.run(
      `INSERT INTO products (name, category, price, description, stock, image)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, category, price, description, stock, image]
    );

    const product = await db.get("SELECT * FROM products WHERE id = ?", [result.lastID]);
    res.status(201).json({ message: "Product added", product: mapId(product) });
  } catch (error) {
    res.status(500).json({ message: "Failed to add product", error: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { error, value } = validateProductPayload(req.body);
    if (error) return res.status(400).json({ message: error });

    const { name, category, price, description, stock, image } = value;
    const db = getDb();

    const existing = await db.get("SELECT id FROM products WHERE id = ?", [req.params.id]);
    if (!existing) return res.status(404).json({ message: "Product not found" });

    await db.run(
      `UPDATE products
       SET name = ?, category = ?, price = ?, description = ?, stock = ?, image = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [name, category, price, description, stock, image, req.params.id]
    );

    const updated = await db.get("SELECT * FROM products WHERE id = ?", [req.params.id]);
    res.json({ message: "Product updated", product: mapId(updated) });
  } catch (error) {
    res.status(500).json({ message: "Failed to update product", error: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const db = getDb();
    const result = await db.run("DELETE FROM products WHERE id = ?", [req.params.id]);
    if (result.changes === 0) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete product", error: error.message });
  }
};
