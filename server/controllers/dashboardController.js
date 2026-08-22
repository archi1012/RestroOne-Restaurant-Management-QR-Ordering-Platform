import Order from '../models/Order.js';
import mongoose from 'mongoose';

export const getDashboard = async (req, res) => {
  try {
    const rid = new mongoose.Types.ObjectId(req.params.restaurantId);
    const now = new Date();
    const startOfDay = new Date(now); startOfDay.setHours(0, 0, 0, 0);
    const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate() - 6); startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [todayStats, weeklyRevenue, monthlyRevenue, topItems, statusBreakdown] = await Promise.all([
      Order.aggregate([
        { $match: { restaurant: rid, createdAt: { $gte: startOfDay } } },
        { $group: { _id: null, count: { $sum: 1 }, revenue: { $sum: '$total' } } },
      ]),
      Order.aggregate([
        { $match: { restaurant: rid, paymentStatus: 'paid', createdAt: { $gte: startOfWeek } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$total' } } },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: { restaurant: rid, paymentStatus: 'paid', createdAt: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      Order.aggregate([
        { $match: { restaurant: rid } },
        { $unwind: '$items' },
        { $group: { _id: '$items.name', count: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
      Order.aggregate([
        { $match: { restaurant: rid } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    res.json({
      today: todayStats[0] || { count: 0, revenue: 0 },
      weeklyRevenue,
      monthlyRevenue: monthlyRevenue[0]?.total || 0,
      topItems,
      statusBreakdown,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
