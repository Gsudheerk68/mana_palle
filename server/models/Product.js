const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    store: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      index: true,
    },
    name: { type: String, required: [true, "Product name is required"], trim: true },
    description: { type: String, trim: true, default: "" },
    category: {
      type: String,
      enum: [
        "Rice & Grains",
        "Pulses",
        "Oil & Ghee",
        "Spices",
        "Vegetables",
        "Fruits",
        "Dairy",
        "Snacks",
        "Beverages",
        "Household",
        "Other",
      ],
      default: "Other",
    },
    price: { type: Number, required: [true, "Price is required"], min: 0 },
    unit: {
      type: String,
      enum: ["kg", "g", "litre", "ml", "packet", "piece", "dozen"],
      default: "piece",
    },
    stock: { type: Number, required: true, min: 0, default: 0 },
    image: { type: String, default: "" },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", category: "text" });

module.exports = mongoose.model("Product", productSchema);
