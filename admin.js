const router = require('express').Router();
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');
const Rider = require('../models/Rider');
const { protect, requireRole } = require('../middleware/auth');

// ─── GET /api/admin/stats ─── (platform overview)
router.get('/stats', protect, requireRole('admin'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalUsers, totalRestaurants, totalOrders,
      ordersToday, activeOrders, totalRiders,
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Restaurant.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: today } }),
      Order.countDocuments({ status: { $in: ['pending', 'confirmed', 'preparing', 'on_the_way'] } }),
      Rider.countDocuments(),
    ]);

    const revenueToday = await Order.aggregate([
      { $match: { createdAt: { $gte: today }, status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    const revenueAllTime = await Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    // Weekly revenue (last 7 days)
    const weeklyRevenue = await Order.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, status: { $ne: 'cancelled' } } },
      { $group: { _id: { $dayOfWeek: '$createdAt' }, revenue: { $sum: '$total' }, orders: { $sum: 1 } } },
      { $sort: { '_id': 1 } }
    ]);

    res.json({
      totalUsers,
      totalRestaurants,
      totalOrders,
      ordersToday,
      activeOrders,
      totalRiders,
      revenueToday: revenueToday[0]?.total || 0,
      revenueAllTime: revenueAllTime[0]?.total || 0,
      weeklyRevenue,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/admin/recent-orders ───
router.get('/recent-orders', protect, requireRole('admin'), async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('customer', 'name')
      .populate('restaurant', 'name emoji')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/admin/top-restaurants ───
router.get('/top-restaurants', protect, requireRole('admin'), async (req, res) => {
  try {
    const restaurants = await Restaurant.find()
      .sort({ totalOrders: -1 })
      .limit(10)
      .select('name emoji rating totalOrders totalRevenue area isOpen');
    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── DELETE /api/admin/restaurants/:id ─── (admin delete restaurant)
router.delete('/restaurants/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    await Restaurant.findByIdAndDelete(req.params.id);
    res.json({ message: 'Restaurant deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
