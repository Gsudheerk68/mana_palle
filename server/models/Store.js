const mongoose = require("mongoose");

const storeSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, // one store per owner
    },
    name: { type: String, required: [true, "Store name is required"], trim: true },
    description: { type: String, trim: true, default: "" },
    village: { type: String, required: [true, "Village/town is required"], trim: true },
    address: { type: String, required: [true, "Store address is required"], trim: true },
    phone: { type: String, trim: true },
    image: { type: String, default: "" },
    isOpen: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Helps with searching stores by name or village
storeSchema.index({ name: "text", village: "text" });

module.exports = mongoose.model("Store", storeSchema);
