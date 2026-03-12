const express = require("express");
const { checkout, getMyOrders, getAllOrders } = require("../controllers/orderController");
const { authRequired, adminOnly } = require("../middleware/auth");

const router = express.Router();

router.use(authRequired);
router.post("/checkout", checkout);
router.get("/my", getMyOrders);
router.get("/all", adminOnly, getAllOrders);

module.exports = router;