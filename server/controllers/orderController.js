const Order = require("../models/Order");
const Product = require("../models/Product");
const Store = require("../models/Store");
const asyncHandler = require("../utils/asyncHandler");

// Puts stock back (used on rejection, cancellation, or failed order creation)
const restoreStock = async (items) => {
  if (!items.length) return;
  await Product.bulkWrite(
    items.map((i) => ({
      updateOne: {
        filter: { _id: i.product },
        update: { $inc: { stock: i.quantity } },
      },
    }))
  );
};

const pushStatus = (order, status, note) => {
  order.status = status;
  order.statusHistory.push({ status, note, at: new Date() });
};

const getOwnedStore = async (req, res) => {
  const store = await Store.findOne({ owner: req.user._id });
  if (!store) {
    res.status(404);
    throw new Error("Store not found for this account");
  }
  return store;
};

// Loads an order that belongs to the logged-in store
const getStoreOrder = async (req, res) => {
  const store = await getOwnedStore(req, res);
  const order = await Order.findById(req.params.id);
  if (!order || order.store.toString() !== store._id.toString()) {
    res.status(404);
    throw new Error("Order not found for your store");
  }
  return order;
};

// @desc   Place an order (customer)
// @route  POST /api/orders
// @body   { items: [{ productId, quantity }], deliveryName?, deliveryPhone?, deliveryVillage?, deliveryAddress? }
// @access Private (customer)
const placeOrder = asyncHandler(async (req, res) => {
  const { items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error("Cart is empty");
  }

  // Merge duplicate product lines and validate quantities
  const qtyByProduct = new Map();
  for (const line of items) {
    const qty = Number(line.quantity);
    if (!line.productId || !Number.isInteger(qty) || qty < 1) {
      res.status(400);
      throw new Error("Each item needs a productId and a whole-number quantity of at least 1");
    }
    qtyByProduct.set(line.productId, (qtyByProduct.get(line.productId) || 0) + qty);
  }

  const productIds = [...qtyByProduct.keys()];
  const products = await Product.find({ _id: { $in: productIds } });

  if (products.length !== productIds.length) {
    res.status(400);
    throw new Error("One or more products no longer exist");
  }

  // All items must come from a single store
  const storeId = products[0].store.toString();
  if (products.some((p) => p.store.toString() !== storeId)) {
    res.status(400);
    throw new Error("You can only order from one store at a time");
  }

  const store = await Store.findById(storeId);
  if (!store || !store.isOpen) {
    res.status(400);
    throw new Error("This store is currently closed");
  }

  // Delivery details (fall back to the customer's profile)
  const deliveryName = req.body.deliveryName || req.user.name;
  const deliveryPhone = req.body.deliveryPhone || req.user.phone;
  const deliveryVillage = req.body.deliveryVillage || req.user.village;
  const deliveryAddress = req.body.deliveryAddress || req.user.address;

  if (!deliveryVillage || !deliveryAddress) {
    res.status(400);
    throw new Error("Delivery village and address are required");
  }

  // Reserve stock atomically, one product at a time
  const reserved = [];
  const orderItems = [];
  let totalAmount = 0;

  for (const product of products) {
    const quantity = qtyByProduct.get(product._id.toString());

    const updated = await Product.findOneAndUpdate(
      { _id: product._id, isAvailable: true, stock: { $gte: quantity } },
      { $inc: { stock: -quantity } },
      { new: true }
    );

    if (!updated) {
      await restoreStock(reserved); // undo what we reserved so far
      res.status(400);
      throw new Error(`"${product.name}" is out of stock or has less than ${quantity} available`);
    }

    reserved.push({ product: product._id, quantity });
    orderItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      unit: product.unit,
      quantity,
    });
    totalAmount += product.price * quantity;
  }

  try {
    const order = await Order.create({
      customer: req.user._id,
      store: store._id,
      items: orderItems,
      totalAmount,
      deliveryName,
      deliveryPhone,
      deliveryVillage,
      deliveryAddress,
      statusHistory: [{ status: "placed", at: new Date(), note: "Order placed" }],
    });
    res.status(201).json({ order });
  } catch (err) {
    await restoreStock(reserved);
    throw err;
  }
});

// @desc   Customer's own orders
// @route  GET /api/orders/my
// @access Private (customer)
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ customer: req.user._id })
    .populate("store", "name village phone")
    .sort({ createdAt: -1 });
  res.json({ count: orders.length, orders });
});

// @desc   Orders received by the store
// @route  GET /api/orders/store?status=placed
// @access Private (store)
const getStoreOrders = asyncHandler(async (req, res) => {
  const store = await getOwnedStore(req, res);
  const filter = { store: store._id };
  if (req.query.status) filter.status = req.query.status;

  const orders = await Order.find(filter)
    .populate("customer", "name phone village")
    .sort({ createdAt: -1 });
  res.json({ count: orders.length, orders });
});

// @desc   Single order (the customer who placed it, or the store that received it)
// @route  GET /api/orders/:id
// @access Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("store", "name village address phone owner")
    .populate("customer", "name phone village");

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  const isCustomer = order.customer._id.toString() === req.user._id.toString();
  const isStoreOwner = order.store.owner.toString() === req.user._id.toString();

  if (!isCustomer && !isStoreOwner) {
    res.status(403);
    throw new Error("You can't view this order");
  }

  res.json({ order });
});

// @desc   Customer cancels an order (only while still "placed")
// @route  PUT /api/orders/:id/cancel
// @access Private (customer)
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order || order.customer.toString() !== req.user._id.toString()) {
    res.status(404);
    throw new Error("Order not found");
  }
  if (order.status !== "placed") {
    res.status(400);
    throw new Error(`Order is already ${order.status} and can't be cancelled`);
  }

  pushStatus(order, "cancelled", "Cancelled by customer");
  await order.save();
  await restoreStock(order.items);
  res.json({ order });
});

// @desc   Store accepts an order
// @route  PUT /api/orders/:id/accept
// @access Private (store)
const acceptOrder = asyncHandler(async (req, res) => {
  const order = await getStoreOrder(req, res);
  if (order.status !== "placed") {
    res.status(400);
    throw new Error(`Only new orders can be accepted (current status: ${order.status})`);
  }
  pushStatus(order, "accepted", "Accepted by store");
  await order.save();
  res.json({ order });
});

// @desc   Store rejects an order
// @route  PUT /api/orders/:id/reject
// @body   { reason? }
// @access Private (store)
const rejectOrder = asyncHandler(async (req, res) => {
  const order = await getStoreOrder(req, res);
  if (order.status !== "placed") {
    res.status(400);
    throw new Error(`Only new orders can be rejected (current status: ${order.status})`);
  }
  pushStatus(order, "rejected", req.body.reason || "Rejected by store");
  await order.save();
  await restoreStock(order.items);
  res.json({ order });
});

// @desc   Store ships an accepted order
// @route  PUT /api/orders/:id/ship
// @access Private (store)
const shipOrder = asyncHandler(async (req, res) => {
  const order = await getStoreOrder(req, res);
  if (order.status !== "accepted") {
    res.status(400);
    throw new Error("Only accepted orders can be shipped");
  }
  pushStatus(order, "shipped", "Order shipped");
  await order.save();
  res.json({ order });
});

// @desc   Store marks a shipped order as delivered
// @route  PUT /api/orders/:id/deliver
// @access Private (store)
const deliverOrder = asyncHandler(async (req, res) => {
  const order = await getStoreOrder(req, res);
  if (order.status !== "shipped") {
    res.status(400);
    throw new Error("Only shipped orders can be marked delivered");
  }
  pushStatus(order, "delivered", "Order delivered");
  await order.save();
  res.json({ order });
});

module.exports = {
  placeOrder,
  getMyOrders,
  getStoreOrders,
  getOrderById,
  cancelOrder,
  acceptOrder,
  rejectOrder,
  shipOrder,
  deliverOrder,
};
