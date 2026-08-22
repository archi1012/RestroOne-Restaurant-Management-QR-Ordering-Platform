import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import Order from '../models/Order.js';

const router = Router();

// GET /api/orders/:orderId — customer order status (own orders only) or staff
router.get('/:orderId', protect, async (req, res) => {
  const order = await Order.findById(req.params.orderId)
    .populate('items.menuItem', 'name price')
    .populate('table', 'number')
    .populate('restaurant', 'name');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const isCustomerOwner = req.user.role === 'customer' && order.customer?.toString() === req.user._id.toString();
  const isStaff = ['restaurant_admin', 'staff', 'super_admin'].includes(req.user.role);
  if (!isCustomerOwner && !isStaff)
    return res.status(403).json({ message: 'Access denied' });
  res.json(order);
});

export default router;
