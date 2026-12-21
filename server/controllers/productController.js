const Product = require("../models/Product");
const Store = require("../models/Store");
const asyncHandler = require("../utils/asyncHandler");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getOwnedStore = async (req, res) => {
  const store = await Store.findOne({ owner: req.user._id });
  if (!store) {
    res.status(404);
    throw new Error("Store not found for this account");
  }
  return store;
};

// @desc   Products of a store (customers browsing)
// @route  GET /api/products/store/:storeId?search=&category=&inStock=true
// @access Public
const getStoreProducts = asyncHandler(async (req, res) => {
  const { search, category, inStock } = req.query;
  const filter = { store: req.params.storeId, isAvailable: true };

  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };
  if (category) filter.category = category;
  if (inStock === "true") filter.stock = { $gt: 0 };

  const products = await Product.find(filter).sort({ category: 1, name: 1 });
  res.json({ count: products.length, products });
});

// @desc   All products of the logged-in store (including hidden ones)
// @route  GET /api/products/mine
// @access Private (store)
const getMyProducts = asyncHandler(async (req, res) => {
  const store = await getOwnedStore(req, res);
  const products = await Product.find({ store: store._id }).sort({ createdAt: -1 });
  res.json({ count: products.length, products });
});

// @desc   Single product
// @route  GET /api/products/:id
// @access Public
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate("store", "name village isOpen");
  if (!product) {
    res.status(404);
    throw new Error("Product not found");
  }
  res.json({ product });
});

// @desc   Add a product
// @route  POST /api/products
// @access Private (store)
const createProduct = asyncHandler(async (req, res) => {
  const store = await getOwnedStore(req, res);
  const { name, description, category, price, unit, stock, image } = req.body;

  if (!name || price === undefined) {
    res.status(400);
    throw new Error("Product name and price are required");
  }

  const product = await Product.create({
    store: store._id,
    name, description, category, price, unit, stock, image,
  });

  res.status(201).json({ product });
});

// @desc   Edit a product
// @route  PUT /api/products/:id
// @access Private (store)
const updateProduct = asyncHandler(async (req, res) => {
  const store = await getOwnedStore(req, res);
  const product = await Product.findById(req.params.id);

  if (!product || product.store.toString() !== store._id.toString()) {
    res.status(404);
    throw new Error("Product not found in your store");
  }

  const allowed = ["name", "description", "category", "price", "unit", "stock", "image", "isAvailable"];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) product[field] = req.body[field];
  });

  await product.save();
  res.json({ product });
});

// @desc   Delete a product
// @route  DELETE /api/products/:id
// @access Private (store)
const deleteProduct = asyncHandler(async (req, res) => {
  const store = await getOwnedStore(req, res);
  const product = await Product.findById(req.params.id);

  if (!product || product.store.toString() !== store._id.toString()) {
    res.status(404);
    throw new Error("Product not found in your store");
  }

  await product.deleteOne();
  res.json({ message: "Product deleted", id: req.params.id });
});

module.exports = {
  getStoreProducts,
  getMyProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
