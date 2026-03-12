const { getDb } = require("../db");

exports.checkout = async (req, res) => {
  const db = getDb();

  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Admin accounts cannot place orders" });
    }

    const deliveryAddress = String(req.body.delivery_address || "").trim();
    if (!deliveryAddress) {
      return res.status(400).json({ message: "Delivery address is required" });
    }

    await db.run("BEGIN TRANSACTION");

    const cartItems = await db.all(
      `SELECT c.product_id, c.quantity, p.name, p.price, p.stock
       FROM cart c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = ?`,
      [req.user.id]
    );

    if (!cartItems.length) {
      await db.run("ROLLBACK");
      return res.status(400).json({ message: "Cart is empty" });
    }

    let total_price = 0;
    for (const item of cartItems) {
      if (item.stock < item.quantity) {
        await db.run("ROLLBACK");
        return res.status(400).json({ message: `Insufficient stock for ${item.name}` });
      }
      total_price += item.price * item.quantity;
    }

    const orderResult = await db.run(
      "INSERT INTO orders (user_id, total_price, delivery_address, eta_minutes, order_date) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)",
      [req.user.id, total_price, deliveryAddress, 15]
    );

    for (const item of cartItems) {
      await db.run(
        `INSERT INTO order_items (order_id, product_id, name, price, quantity)
         VALUES (?, ?, ?, ?, ?)`,
        [orderResult.lastID, item.product_id, item.name, item.price, item.quantity]
      );

      await db.run(
        "UPDATE products SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [item.quantity, item.product_id]
      );
    }

    await db.run("DELETE FROM cart WHERE user_id = ?", [req.user.id]);
    await db.run("COMMIT");

    const items = await db.all("SELECT product_id, name, price, quantity FROM order_items WHERE order_id = ?", [orderResult.lastID]);
    const order = {
      _id: orderResult.lastID,
      user_id: req.user.id,
      products: items,
      total_price,
      delivery_address: deliveryAddress,
      eta_minutes: 15,
      order_date: new Date().toISOString(),
    };

    res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) {
    try {
      await db.run("ROLLBACK");
    } catch (rollbackError) {
      // Ignore rollback error.
    }
    res.status(500).json({ message: "Checkout failed", error: error.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Admin accounts do not have personal order history" });
    }

    const db = getDb();
    const orders = await db.all(
      "SELECT id, user_id, total_price, delivery_address, eta_minutes, order_date FROM orders WHERE user_id = ? ORDER BY id DESC",
      [req.user.id]
    );

    const result = [];
    for (const order of orders) {
      const products = await db.all("SELECT product_id, name, price, quantity FROM order_items WHERE order_id = ?", [order.id]);
      result.push({
        _id: order.id,
        user_id: order.user_id,
        products,
        total_price: order.total_price,
        delivery_address: order.delivery_address,
        eta_minutes: order.eta_minutes,
        order_date: order.order_date,
      });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch orders", error: error.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const db = getDb();
    const orders = await db.all(
      `SELECT o.id, o.user_id, o.total_price, o.delivery_address, o.eta_minutes, o.order_date, u.name AS user_name, u.email AS user_email
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.id DESC`
    );

    const result = [];
    for (const order of orders) {
      const products = await db.all("SELECT product_id, name, price, quantity FROM order_items WHERE order_id = ?", [order.id]);
      result.push({
        _id: order.id,
        user_id: { _id: order.user_id, name: order.user_name, email: order.user_email },
        products,
        total_price: order.total_price,
        delivery_address: order.delivery_address,
        eta_minutes: order.eta_minutes,
        order_date: order.order_date,
      });
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch all orders", error: error.message });
  }
};
