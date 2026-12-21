const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    unit: { type: String },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: String,
    at: { type: Date, default: Date.now },
    note: String,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    store: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: [(v) => v.length > 0, "Order must have at least one item"],
    },
    totalAmount: { type: Number, required: true, min: 0 },

    // Delivery details
    deliveryName: { type: String, required: true },
    deliveryPhone: { type: String, required: true },
    deliveryVillage: { type: String, required: true },
    deliveryAddress: { type: String, required: true },

    paymentMethod: { type: String, enum: ["COD"], default: "COD" },

    // placed -> accepted -> shipped -> delivered
    // placed -> rejected (by store) | cancelled (by customer)
    status: {
      type: String,
      enum: ["placed", "accepted", "rejected", "shipped", "delivered", "cancelled"],
      default: "placed",
      index: true,
    },
    statusHistory: [statusHistorySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
