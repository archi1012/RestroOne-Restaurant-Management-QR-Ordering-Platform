import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import User from '../models/User.js';
import Order from '../models/Order.js';

const router = Router();

// All customers
router.get('/', protect, authorize('super_admin'), async (req, res) => {
  const { search } = req.query;
  const filter = { role: 'customer' };
  if (search) filter.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];
  const customers = await User.find(filter).select('-password').sort('-createdAt');
  res.json(customers);
});

// Single customer + their restaurant interactions
router.get('/:customerId', protect, authorize('super_admin'), async (req, res) => {
  const customer = await User.findOne({ _id: req.params.customerId, role: 'customer' }).select('-password');
  if (!customer) return res.status(404).json({ message: 'Customer not found' });

  const orders = await Order.find({ customer: req.params.customerId })
    .populate('restaurant', 'name')
    .sort('-createdAt')
    .limit(50);

  // Unique restaurants this customer has ordered from
  const restaurantMap = {};
  orders.forEach((o) => {
    if (o.restaurant) restaurantMap[o.restaurant._id] = o.restaurant.name;
  });

  res.json({
    customer,
    restaurants: Object.entries(restaurantMap).map(([id, name]) => ({ id, name })),
    recentOrders: orders,
  });
});

export default router;
