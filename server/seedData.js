const bcrypt = require("bcryptjs");
const { getDb } = require("./db");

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

const sampleProducts = [
  { name: "Engineering Notebook", category: "Stationery", price: 120, description: "A4 ruled notebook with 300 pages.", stock: 60 },
  { name: "Exam Highlighter Set", category: "Stationery", price: 199, description: "Pack of 6 smooth highlighters for notes.", stock: 55 },
  { name: "Graph Sheets Pack", category: "Stationery", price: 89, description: "A4 graph sheets for assignments and records.", stock: 80 },
  { name: "Sticky Notes Combo", category: "Stationery", price: 149, description: "Color sticky notes for quick revision reminders.", stock: 75 },
  { name: "Blue Gel Pen Pack", category: "Stationery", price: 110, description: "Set of 10 smooth-flow blue gel pens.", stock: 90 },
  { name: "Exam Pad", category: "Stationery", price: 159, description: "Hardboard exam writing pad with clip.", stock: 50 },
  { name: "File Folder Set", category: "Stationery", price: 129, description: "Transparent folder set to organize notes.", stock: 65 },

  { name: "Scientific Calculator", category: "Electronics", price: 899, description: "Student-friendly calculator for exams.", stock: 20 },
  { name: "USB Pen Drive 64GB", category: "Electronics", price: 649, description: "Portable storage for project files.", stock: 45 },
  { name: "Wireless Mouse", category: "Electronics", price: 799, description: "Compact wireless mouse for laptop usage.", stock: 30 },
  { name: "Power Bank 10000mAh", category: "Electronics", price: 1299, description: "Fast charging power bank for long campus days.", stock: 22 },
  { name: "Type-C Charging Cable", category: "Electronics", price: 249, description: "Durable 1 meter fast charge cable.", stock: 80 },
  { name: "Headphones", category: "Electronics", price: 1399, description: "Wired headphones for online lectures.", stock: 18 },
  { name: "Mini Bluetooth Speaker", category: "Electronics", price: 999, description: "Portable speaker for hostel rooms.", stock: 20 },

  { name: "Laptop Backpack", category: "Bags", price: 1499, description: "Durable backpack with padded laptop compartment.", stock: 25 },
  { name: "Sling Utility Bag", category: "Bags", price: 699, description: "Compact crossbody bag for everyday campus use.", stock: 35 },
  { name: "Drawstring Gym Bag", category: "Bags", price: 349, description: "Lightweight bag for sports and activities.", stock: 40 },
  { name: "Waterproof Book Bag", category: "Bags", price: 999, description: "Rain-safe bag to protect books and devices.", stock: 24 },

  { name: "Water Bottle", category: "Lifestyle", price: 299, description: "1L stainless steel bottle for daily campus use.", stock: 70 },
  { name: "Tiffin Lunch Box", category: "Lifestyle", price: 349, description: "Leak-proof lunch box for daily classes.", stock: 45 },
  { name: "Compact Umbrella", category: "Lifestyle", price: 399, description: "Foldable umbrella that fits in backpack.", stock: 42 },
  { name: "Travel Coffee Mug", category: "Lifestyle", price: 459, description: "Insulated mug for tea and coffee.", stock: 30 },

  { name: "ID Card Holder", category: "Campus Essentials", price: 99, description: "Durable transparent holder with neck strap.", stock: 120 },
  { name: "Timetable Planner", category: "Campus Essentials", price: 129, description: "Weekly planner for classes and tasks.", stock: 65 },
  { name: "Attendance Register", category: "Campus Essentials", price: 179, description: "Compact register to track attendance.", stock: 30 },
  { name: "Seminar Notebook", category: "Campus Essentials", price: 140, description: "Notebook for workshop and seminar notes.", stock: 50 },

  { name: "Lab Coat", category: "Lab Essentials", price: 499, description: "Comfortable white coat for lab sessions.", stock: 30 },
  { name: "Lab Record Book", category: "Lab Essentials", price: 179, description: "Practical record notebook with index pages.", stock: 55 },
  { name: "Safety Gloves", category: "Lab Essentials", price: 220, description: "Reusable safety gloves for experiments.", stock: 40 },
  { name: "Protective Goggles", category: "Lab Essentials", price: 299, description: "Clear protective goggles for chemistry labs.", stock: 34 },

  { name: "Mini Desk Lamp", category: "Hostel", price: 899, description: "LED lamp for late-night study sessions.", stock: 30 },
  { name: "Bedside Organizer", category: "Hostel", price: 359, description: "Hanging organizer for daily essentials.", stock: 28 },
  { name: "Extension Board", category: "Hostel", price: 499, description: "4-socket extension board with safety switch.", stock: 35 },
  { name: "Laundry Basket", category: "Hostel", price: 299, description: "Foldable laundry basket for hostel rooms.", stock: 25 },
];

async function seedInitialData() {
  const db = getDb();

  let inserted = 0;
  for (const p of sampleProducts) {
    const exists = await db.get("SELECT id FROM products WHERE name = ?", [p.name]);
    if (!exists) {
      await db.run(
        `INSERT INTO products (name, category, price, description, stock, image)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [p.name, p.category, p.price, p.description, p.stock, getProductImageUrl(p.name, p.category)]
      );
      inserted += 1;
    }
  }

  const allProducts = await db.all("SELECT id, name, category FROM products");
  for (const p of allProducts) {
    await db.run("UPDATE products SET image = ? WHERE id = ?", [getProductImageUrl(p.name, p.category), p.id]);
  }

  if (inserted > 0) {
    console.log(`${inserted} sample products inserted`);
  }

  const adminEmail = process.env.ADMIN_EMAIL || "admin@campuskart.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const existingAdmin = await db.get("SELECT id FROM users WHERE email = ?", [adminEmail]);

  if (!existingAdmin) {
    const hash = await bcrypt.hash(adminPassword, 10);
    await db.run(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      ["CampusKart Admin", adminEmail, hash, "admin"]
    );
    console.log("Default admin user created");
  }
}

module.exports = seedInitialData;
