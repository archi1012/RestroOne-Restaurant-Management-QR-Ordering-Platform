import Restaurant from '../models/Restaurant.js';
import User from '../models/User.js';
import MenuItem from '../models/MenuItem.js';
import Order from '../models/Order.js';
import Table from '../models/Table.js';
import QRCode from 'qrcode';

export const getAllRestaurants = async (req, res) => {
  const restaurants = await Restaurant.find().populate('owner', 'name email');
  res.json(restaurants);
};

export const getRestaurant = async (req, res) => {
  const r = await Restaurant.findById(req.params.id).populate('owner', 'name email');
  if (!r) return res.status(404).json({ message: 'Restaurant not found' });
  res.json(r);
};

export const createRestaurant = async (req, res) => {
  const { name, email, phone, address, logo, cuisine, plan, taxRate, currency } = req.body;
  if (!name || !email) return res.status(400).json({ message: 'Restaurant name and email are required' });
  const restaurant = await Restaurant.create({
    name, email, phone, address, logo, cuisine, plan, taxRate, currency, owner: req.user._id,
  });
  restaurant.qrCode = await QRCode.toDataURL(`${process.env.CLIENT_URL}/r/${restaurant._id}`);
  await restaurant.save();
  res.status(201).json(restaurant);
};

export const updateRestaurant = async (req, res) => {
  // Strip fields that should never be updated via this endpoint
  const { owner, ...safe } = req.body;
  const r = await Restaurant.findByIdAndUpdate(req.params.id, safe, { new: true, runValidators: true });
  res.json(r);
};

export const approveRestaurant = async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'approved', 'suspended'].includes(status))
    return res.status(400).json({ message: 'Invalid status' });
  const r = await Restaurant.findByIdAndUpdate(req.params.id, { status }, { new: true });
  res.json(r);
};

export const regenerateRestaurantQr = async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  restaurant.qrCode = await QRCode.toDataURL(`${process.env.CLIENT_URL}/r/${restaurant._id}`);
  await restaurant.save();
  res.json({ qrCode: restaurant.qrCode });
};

// Cascade delete — removes all restaurant-scoped data, never touches global customer accounts
export const deleteRestaurant = async (req, res) => {
  const { id } = req.params;
  const restaurant = await Restaurant.findById(id);
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

  await Promise.all([
    MenuItem.deleteMany({ restaurant: id }),
    Table.deleteMany({ restaurant: id }),
    Order.deleteMany({ restaurant: id }),
    User.deleteMany({ restaurant: id, role: { $in: ['restaurant_admin', 'staff'] } }),
    Restaurant.findByIdAndDelete(id),
  ]);

  res.json({ message: 'Restaurant and all associated data deleted' });
};

export const getStaff = async (req, res) => {
  const staff = await User.find({
    restaurant: req.params.id,
    role: { $in: ['staff', 'restaurant_admin'] },
  }).select('-password');
  res.json(staff);
};

// Only super_admin can create employee accounts — no public self-registration
export const addStaff = async (req, res) => {
  const { name, email, password, role = 'staff' } = req.body;
  if (!['staff', 'restaurant_admin'].includes(role))
    return res.status(400).json({ message: 'Invalid role' });
  if (await User.findOne({ email }))
    return res.status(400).json({ message: 'Email already exists' });
  const user = await User.create({ name, email, password, role, restaurant: req.params.id });
  res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role });
};

export const removeStaff = async (req, res) => {
  const user = await User.findOne({ _id: req.params.userId, restaurant: req.params.id });
  if (!user) return res.status(404).json({ message: 'Staff member not found in this restaurant' });
  await user.deleteOne();
  res.json({ message: 'Staff removed' });
};

// Super admin: view all customers who ordered from a restaurant
export const getRestaurantCustomers = async (req, res) => {
  const orders = await Order.find({ restaurant: req.params.id })
    .distinct('customer');
  const customers = await User.find({ _id: { $in: orders }, role: 'customer' })
    .select('name email createdAt');
  res.json(customers);
};
