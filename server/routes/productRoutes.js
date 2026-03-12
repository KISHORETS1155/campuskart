const express = require("express");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", authRequired, adminOnly, createProduct);
router.put("/:id", authRequired, adminOnly, updateProduct);
router.delete("/:id", authRequired, adminOnly, deleteProduct);

module.exports = router;