import MenuItem from '../models/MenuItem.js';
import Restaurant from '../models/Restaurant.js';

export const getMenu = async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.restaurantId).select('status');
  if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
  if (restaurant.status !== 'approved') return res.status(403).json({ message: 'Restaurant is unavailable' });
  const items = await MenuItem.find({ restaurant: req.params.restaurantId });
  res.json(items);
};

export const createItem = async (req, res) => {
  const item = await MenuItem.create({ ...req.body, restaurant: req.params.restaurantId });
  res.status(201).json(item);
};

export const updateItem = async (req, res) => {
  const item = await MenuItem.findOneAndUpdate(
    { _id: req.params.itemId, restaurant: req.params.restaurantId },
    req.body,
    { new: true }
  );
  if (!item) return res.status(404).json({ message: 'Item not found' });
  res.json(item);
};

export const deleteItem = async (req, res) => {
  await MenuItem.findOneAndDelete({ _id: req.params.itemId, restaurant: req.params.restaurantId });
  res.json({ message: 'Item deleted' });
};

export const toggleAvailability = async (req, res) => {
  const item = await MenuItem.findOne({ _id: req.params.itemId, restaurant: req.params.restaurantId });
  if (!item) return res.status(404).json({ message: 'Item not found' });
  item.isAvailable = !item.isAvailable;
  await item.save();
  res.json(item);
};
