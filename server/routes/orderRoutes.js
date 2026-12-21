const express = require("express");
const {
  placeOrder,
  getMyOrders,
  getStoreOrders,
  getOrderById,
  cancelOrder,
  acceptOrder,
  rejectOrder,
  shipOrder,
  deliverOrder,
} = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// Customer
router.post("/", authorize("customer"), placeOrder);
router.get("/my", authorize("customer"), getMyOrders);
router.put("/:id/cancel", authorize("customer"), cancelOrder);

// Store
router.get("/store", authorize("store"), getStoreOrders);
router.put("/:id/accept", authorize("store"), acceptOrder);
router.put("/:id/reject", authorize("store"), rejectOrder);
router.put("/:id/ship", authorize("store"), shipOrder);
router.put("/:id/deliver", authorize("store"), deliverOrder);

// Either side (access checked inside the controller). Keep last.
router.get("/:id", getOrderById);

module.exports = router;
