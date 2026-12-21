const express = require("express");
const {
  getStores,
  getStoreById,
  getMyStore,
  updateMyStore,
} = require("../controllers/storeController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getStores);

router.get("/mine", protect, authorize("store"), getMyStore);
router.put("/mine", protect, authorize("store"), updateMyStore);

router.get("/:id", getStoreById);

module.exports = router;
