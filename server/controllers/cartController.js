const { getDb, mapId } = require("../db");

exports.getCart = async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Admin accounts cannot use cart" });
    }

    const db = getDb();
    const rows = await db.all(
      `SELECT c.id AS cart_id, c.user_id, c.product_id, c.quantity,
              p.id AS p_id, p.name, p.category, p.price, p.description, p.stock, p.image
       FROM cart c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = ?
       ORDER BY c.id DESC`,
      [req.user.id]
    );

    const items = rows.map((r) => ({
      _id: r.cart_id,
      user_id: r.user_id,
      quantity: r.quantity,
      product_id: mapId({
        id: r.p_id,
        name: r.name,
        category: r.category,
        price: r.price,
        description: r.description,
        stock: r.stock,
        image: r.image,
      }),
    }));

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch cart", error: error.message });
  }
};

exports.addToCart = async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Admin accounts cannot add items to cart" });
    }

    const { product_id, quantity = 1 } = req.body;
    const qty = Number(quantity);
    const db = getDb();

    const product = await db.get("SELECT * FROM products WHERE id = ?", [product_id]);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (product.stock < qty) return res.status(400).json({ message: "Insufficient stock" });

    const existing = await db.get("SELECT * FROM cart WHERE user_id = ? AND product_id = ?", [req.user.id, product_id]);

    if (existing) {
      const newQty = existing.quantity + qty;
      if (product.stock < newQty) return res.status(400).json({ message: "Insufficient stock" });
      await db.run("UPDATE cart SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [newQty, existing.id]);
      return res.status(201).json({ message: "Added to cart", item: { ...existing, quantity: newQty, _id: existing.id } });
    }

    const result = await db.run("INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)", [req.user.id, product_id, qty]);
    res.status(201).json({ message: "Added to cart", item: { _id: result.lastID, user_id: req.user.id, product_id, quantity: qty } });
  } catch (error) {
    res.status(500).json({ message: "Failed to add to cart", error: error.message });
  }
};

exports.updateCartQuantity = async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Admin accounts cannot update cart" });
    }

    const { product_id, quantity } = req.body;
    const qty = Number(quantity);
    if (qty < 1) return res.status(400).json({ message: "Quantity must be at least 1" });

    const db = getDb();
    const product = await db.get("SELECT stock FROM products WHERE id = ?", [product_id]);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (product.stock < qty) return res.status(400).json({ message: "Insufficient stock" });

    const existing = await db.get("SELECT * FROM cart WHERE user_id = ? AND product_id = ?", [req.user.id, product_id]);
    if (!existing) return res.status(404).json({ message: "Cart item not found" });

    await db.run("UPDATE cart SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [qty, existing.id]);
    res.json({ message: "Cart updated", item: { ...existing, quantity: qty, _id: existing.id } });
  } catch (error) {
    res.status(500).json({ message: "Failed to update cart", error: error.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Admin accounts cannot remove cart items" });
    }

    const db = getDb();
    const result = await db.run("DELETE FROM cart WHERE user_id = ? AND product_id = ?", [req.user.id, req.params.product_id]);
    if (result.changes === 0) return res.status(404).json({ message: "Cart item not found" });
    res.json({ message: "Item removed from cart" });
  } catch (error) {
    res.status(500).json({ message: "Failed to remove cart item", error: error.message });
  }
};
