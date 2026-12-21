const Store = require("../models/Store");
const asyncHandler = require("../utils/asyncHandler");

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// @desc   Browse all stores (search by name, filter by village)
// @route  GET /api/stores?search=&village=&openOnly=true
// @access Public
const getStores = asyncHandler(async (req, res) => {
  const { search, village, openOnly } = req.query;
  const filter = {};

  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };
  if (village) filter.village = { $regex: escapeRegex(village), $options: "i" };
  if (openOnly === "true") filter.isOpen = true;

  const stores = await Store.find(filter).sort({ isOpen: -1, createdAt: -1 });
  res.json({ count: stores.length, stores });
});

// @desc   Get one store
// @route  GET /api/stores/:id
// @access Public
const getStoreById = asyncHandler(async (req, res) => {
  const store = await Store.findById(req.params.id);
  if (!store) {
    res.status(404);
    throw new Error("Store not found");
  }
  res.json({ store });
});

// @desc   Get the logged-in owner's store
// @route  GET /api/stores/mine
// @access Private (store)
const getMyStore = asyncHandler(async (req, res) => {
  const store = await Store.findOne({ owner: req.user._id });
  if (!store) {
    res.status(404);
    throw new Error("Store not found for this account");
  }
  res.json({ store });
});

// @desc   Update store details (name, address, open/closed...)
// @route  PUT /api/stores/mine
// @access Private (store)
const updateMyStore = asyncHandler(async (req, res) => {
  const store = await Store.findOne({ owner: req.user._id });
  if (!store) {
    res.status(404);
    throw new Error("Store not found for this account");
  }

  const allowed = ["name", "description", "village", "address", "phone", "image", "isOpen"];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) store[field] = req.body[field];
  });

  await store.save();
  res.json({ store });
});

module.exports = { getStores, getStoreById, getMyStore, updateMyStore };
