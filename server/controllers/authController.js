const User = require("../models/User");
const Store = require("../models/Store");
const generateToken = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");

// Builds the response sent back after login/register
const buildAuthResponse = async (user) => {
  const response = {
    token: generateToken(user._id),
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      village: user.village,
      address: user.address,
    },
  };
  if (user.role === "store") {
    response.store = await Store.findOne({ owner: user._id });
  }
  return response;
};

// @desc   Register customer or store owner
// @route  POST /api/auth/register
// @access Public
const register = asyncHandler(async (req, res) => {
  const {
    name, email, phone, password, role,
    village, address,
    storeName, storeDescription, storeAddress, storeVillage,
  } = req.body;

  if (!name || !email || !phone || !password) {
    res.status(400);
    throw new Error("Name, email, phone and password are required");
  }

  const userRole = role === "store" ? "store" : "customer";

  if (userRole === "store" && (!storeName || !storeAddress || !(storeVillage || village))) {
    res.status(400);
    throw new Error("Store name, store address and village are required for stores");
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(400);
    throw new Error("An account with this email already exists");
  }

  const user = await User.create({
    name, email, phone, password,
    role: userRole,
    village, address,
  });

  if (userRole === "store") {
    try {
      await Store.create({
        owner: user._id,
        name: storeName,
        description: storeDescription,
        village: storeVillage || village,
        address: storeAddress,
        phone,
      });
    } catch (err) {
      await User.findByIdAndDelete(user._id); // roll back so the email isn't blocked
      throw err;
    }
  }

  res.status(201).json(await buildAuthResponse(user));
});

// @desc   Login
// @route  POST /api/auth/login
// @access Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  res.json(await buildAuthResponse(user));
});

// @desc   Get current logged-in user
// @route  GET /api/auth/me
// @access Private
const getMe = asyncHandler(async (req, res) => {
  const response = { user: req.user };
  if (req.user.role === "store") {
    response.store = await Store.findOne({ owner: req.user._id });
  }
  res.json(response);
});

// @desc   Update profile (name, phone, village, address)
// @route  PUT /api/auth/profile
// @access Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, village, address } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (phone) user.phone = phone;
  if (village !== undefined) user.village = village;
  if (address !== undefined) user.address = address;

  await user.save();
  res.json({ user });
});

module.exports = { register, login, getMe, updateProfile };
