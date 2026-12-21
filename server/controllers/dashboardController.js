const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Store = require("../models/Store");
const asyncHandler = require("../utils/asyncHandler");

// @desc   Summary numbers for the store dashboard
// @route  GET /api/dashboard/store
// @access Private (store)
const getStoreDashboard = asyncHandler(async (req, res) => {
  const store = await Store.findOne({ owner: req.user._id });
  if (!store) {
    res.status(404);
    throw new Error("Store not found for this account");
  }

  const storeId = new mongoose.Types.ObjectId(store._id);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [statusCounts, revenueAgg, ordersToday, totalProducts, lowStock] = await Promise.all([
    Order.aggregate([
      { $match: { store: storeId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { store: storeId, status: "delivered" } },
      { $group: { _id: null, revenue: { $sum: "$totalAmount" } } },
    ]),
    Order.countDocuments({ store: storeId, createdAt: { $gte: startOfToday } }),
    Product.countDocuments({ store: storeId }),
    Product.find({ store: storeId, stock: { $lte: 5 } })
      .select("name stock unit")
      .sort({ stock: 1 })
      .limit(10),
  ]);

  const orders = {
    placed: 0, accepted: 0, shipped: 0, delivered: 0, rejected: 0, cancelled: 0,
  };
  statusCounts.forEach((s) => {
    orders[s._id] = s.count;
  });

  res.json({
    store: { _id: store._id, name: store.name, isOpen: store.isOpen },
    orders,
    ordersToday,
    totalProducts,
    revenue: revenueAgg[0]?.revenue || 0, // from delivered orders only
    lowStock,
  });
});

module.exports = { getStoreDashboard };
