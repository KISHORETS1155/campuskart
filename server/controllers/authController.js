const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { getDb, mapId } = require("../db");

const makeToken = (user) =>
  jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET || "campuskartsecret", {
    expiresIn: "7d",
  });

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const db = getDb();
    const existing = await db.get("SELECT id FROM users WHERE email = ?", [email]);
    if (existing) return res.status(400).json({ message: "Email already registered" });

    const hash = await bcrypt.hash(password, 10);
    const result = await db.run(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hash, "user"]
    );

    const user = await db.get("SELECT id, name, email, role FROM users WHERE id = ?", [result.lastID]);
    const token = makeToken(user);

    res.status(201).json({
      message: "Registration successful",
      token,
      user: { id: user.id, _id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = getDb();

    const user = await db.get("SELECT * FROM users WHERE email = ?", [email]);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = makeToken(user);
    const safeUser = mapId({ id: user.id, name: user.name, email: user.email, role: user.role });

    res.json({
      message: "Login successful",
      token,
      user: { id: safeUser.id, _id: safeUser._id, name: safeUser.name, email: safeUser.email, role: safeUser.role },
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};

exports.adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = getDb();

    const user = await db.get("SELECT * FROM users WHERE email = ? AND role = 'admin'", [email]);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid admin credentials" });
    }

    const token = makeToken(user);
    res.json({
      message: "Admin login successful",
      token,
      user: { id: user.id, _id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    res.status(500).json({ message: "Admin login failed", error: error.message });
  }
};