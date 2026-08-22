import mongoose from 'mongoose';
import Order from '../models/Order.js';
import MenuItem from '../models/MenuItem.js';
import Restaurant from '../models/Restaurant.js';
import Table from '../models/Table.js';

const calcTotals = async (items, restaurantId) => {
  const restaurant = await Restaurant.findById(restaurantId);
  let subtotal = 0;
  const enriched = await Promise.all(
    items.map(async (i) => {
      const menuItem = await MenuItem.findOne({ _id: i.menuItem, restaurant: restaurantId, isAvailable: true });
      if (!menuItem) throw new Error('One or more menu items are unavailable');
      const price = menuItem.price;
      subtotal += price * i.quantity;
      return { menuItem: i.menuItem, name: menuItem?.name, price, quantity: i.quantity };
    })
  );
  const taxAmount = +(subtotal * (restaurant.taxRate / 100)).toFixed(2);
  return { enriched, subtotal, taxAmount, restaurant };
};

export const createOrder = async (req, res) => {
  try {
    const { items, type, table, notes, discount = 0 } = req.body;
    if (!Array.isArray(items) || !items.length) return res.status(400).json({ message: 'At least one item is required' });
    const restaurant = await Restaurant.findById(req.params.restaurantId);
    if (!restaurant || restaurant.status !== 'approved')
      return res.status(403).json({ message: 'This restaurant is unavailable for ordering' });
    if (table) {
      const validTable = await Table.exists({ _id: table, restaurant: restaurant._id });
      if (!validTable) return res.status(400).json({ message: 'Invalid table for this restaurant' });
    }
    const { enriched, subtotal, taxAmount } = await calcTotals(items, restaurant._id);
    const total = +(subtotal + taxAmount - discount).toFixed(2);

    const order = await Order.create({
      restaurant: req.params.restaurantId,
      customer: req.user?._id,
      table,
      items: enriched,
      type,
      subtotal,
      taxAmount,
      discount,
      total,
      notes,
    });

    req.io?.to(req.params.restaurantId).emit('new_order', order);
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getOrders = async (req, res) => {
  const { status, date } = req.query;
  const filter = { restaurant: req.params.restaurantId };
  if (status) filter.status = status;
  if (date) {
    const start = new Date(date); start.setHours(0, 0, 0, 0);
    const end = new Date(date); end.setHours(23, 59, 59, 999);
    filter.createdAt = { $gte: start, $lte: end };
  }
  const orders = await Order.find(filter).populate('table', 'number').populate('customer', 'name').sort('-createdAt');
  res.json(orders);
};

export const getOrder = async (req, res) => {
  const filter = { _id: req.params.orderId, restaurant: req.params.restaurantId };
  if (req.user.role === 'customer') filter.customer = req.user._id;
  const order = await Order.findOne(filter)
    .populate('items.menuItem', 'name price')
    .populate('table', 'number')
    .populate('customer', 'name email');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
};

export const updateOrderStatus = async (req, res) => {
  const { status, paymentMethod, paymentStatus } = req.body;
  const order = await Order.findOneAndUpdate(
    { _id: req.params.orderId, restaurant: req.params.restaurantId },
    { status, ...(paymentMethod && { paymentMethod }), ...(paymentStatus && { paymentStatus }) },
    { new: true }
  );
  if (!order) return res.status(404).json({ message: 'Order not found' });
  req.io?.to(req.params.restaurantId).emit('order_updated', order);
  res.json(order);
};

export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ customer: req.user._id }).populate('restaurant', 'name').sort('-createdAt');
  res.json(orders);
};

