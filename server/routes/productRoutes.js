const express = require("express");
const {
  getStoreProducts,
  getMyProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Public browsing
router.get("/store/:storeId", getStoreProducts);

// Store owner management (before "/:id")
router.get("/mine", protect, authorize("store"), getMyProducts);
router.post("/", protect, authorize("store"), createProduct);

router.get("/:id", getProductById);
router.put("/:id", protect, authorize("store"), updateProduct);
router.delete("/:id", protect, authorize("store"), deleteProduct);

module.exports = router;
