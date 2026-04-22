const router = require('express').Router();
const Rider = require('../models/Rider');
const Order = require('../models/Order');
const User = require('../models/User');
const { protect, requireRole } = require('../middleware/auth');

// ─── POST /api/riders/register ─── (rider registers profile)
router.post('/register', protect, requireRole('rider'), async (req, res) => {
  try {
    const exists = await Rider.findOne({ user: req.user._id });
    if (exists) return res.status(400).json({ error: 'Rider profile already exists' });
    const rider = await Rider.create({ user: req.user._id, ...req.body });
    res.status(201).json(rider);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ─── GET /api/riders ─── (admin only)
router.get('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const riders = await Rider.find().populate('user', 'name email phone');
    res.json(riders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/riders/me ─── (rider: own profile)
router.get('/me', protect, requireRole('rider'), async (req, res) => {
  try {
    let rider = await Rider.findOne({ user: req.user._id }).populate('activeOrder');
    if (!rider) {
      // Auto-create profile if not exists
      rider = await Rider.create({ user: req.user._id });
    }
    res.json(rider);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── PATCH /api/riders/toggle-online ─── (go online/offline)
router.patch('/toggle-online', protect, requireRole('rider'), async (req, res) => {
  try {
    let rider = await Rider.findOne({ user: req.user._id });
    if (!rider) rider = await Rider.create({ user: req.user._id });
    rider.isOnline = !rider.isOnline;
    await rider.save();
    res.json({ isOnline: rider.isOnline, message: `You are now ${rider.isOnline ? 'ONLINE' : 'OFFLINE'}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/riders/available-orders ─── (orders ready for pickup)
router.get('/available-orders', protect, requireRole('rider'), async (req, res) => {
  try {
    const orders = await Order.find({ status: 'preparing', rider: null })
      .populate('restaurant', 'name address area emoji')
      .populate('customer', 'name phone')
      .limit(5)
      .sort({ createdAt: 1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── PATCH /api/riders/accept/:orderId ─── (accept delivery)
router.patch('/accept/:orderId', protect, requireRole('rider'), async (req, res) => {
  try {
    const rider = await Rider.findOne({ user: req.user._id });
    if (!rider) return res.status(404).json({ error: 'Rider profile not found' });
    if (rider.activeOrder) return res.status(400).json({ error: 'You already have an active delivery' });

    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.rider) return res.status(400).json({ error: 'Order already assigned to another rider' });

    order.rider = req.user._id;
    order.status = 'on_the_way';
    order.statusHistory.push({ status: 'on_the_way', note: 'Rider accepted' });
    await order.save();

    rider.activeOrder = order._id;
    await rider.save();

    res.json({ message: 'Order accepted! Head to the restaurant.', order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── PATCH /api/riders/complete/:orderId ─── (mark delivered)
router.patch('/complete/:orderId', protect, requireRole('rider'), async (req, res) => {
  try {
    const rider = await Rider.findOne({ user: req.user._id });
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    order.status = 'delivered';
    order.deliveredAt = new Date();
    order.statusHistory.push({ status: 'delivered', note: 'Delivered by rider' });
    await order.save();

    // Update rider stats
    const earning = Math.round(order.deliveryFee * 0.8); // 80% of delivery fee
    rider.activeOrder = null;
    rider.totalDeliveries += 1;
    rider.totalEarnings += earning;
    rider.todayDeliveries += 1;
    rider.todayEarnings += earning;
    await rider.save();

    res.json({ message: 'Delivery completed!', earning, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── PATCH /api/riders/location ─── (update GPS location)
router.patch('/location', protect, requireRole('rider'), async (req, res) => {
  try {
    const { lat, lng } = req.body;
    await Rider.findOneAndUpdate({ user: req.user._id }, { currentLocation: { lat, lng } });
    res.json({ message: 'Location updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
