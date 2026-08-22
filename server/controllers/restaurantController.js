import Restaurant from '../models/Restaurant.js';
import User from '../models/User.js';

export const getAllRestaurants = async (req, res) => {
  const restaurants = await Restaurant.find().populate('owner', 'name email');
  res.json(restaurants);
};

export const getRestaurant = async (req, res) => {
  const r = await Restaurant.findById(req.params.id).populate('owner', 'name email');
  if (!r) return res.status(404).json({ message: 'Restaurant not found' });
  res.json(r);
};

export const updateRestaurant = async (req, res) => {
  const r = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  res.json(r);
};

export const approveRestaurant = async (req, res) => {
  const r = await Restaurant.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  res.json(r);
};

export const getStaff = async (req, res) => {
  const staff = await User.find({ restaurant: req.params.id, role: { $in: ['staff', 'restaurant_admin'] } }).select('-password');
  res.json(staff);
};

export const addStaff = async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already exists' });
  const user = await User.create({ name, email, password, role: 'staff', restaurant: req.params.id });
  res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role });
};

export const removeStaff = async (req, res) => {
  await User.findByIdAndDelete(req.params.userId);
  res.json({ message: 'Staff removed' });
};
