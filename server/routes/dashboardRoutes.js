const express = require("express");
const { getStoreDashboard } = require("../controllers/dashboardController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/store", protect, authorize("store"), getStoreDashboard);

module.exports = router;
