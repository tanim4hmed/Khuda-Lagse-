const router = require('express').Router();
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const Promo = require('../models/Promo');
const { protect, requireRole } = require('../middleware/auth');

// ─── POST /api/orders ─── (place order)
router.post('/', protect, requireRole('customer'), async (req, res) => {
  try {
    const { restaurantId, items, paymentMethod, deliveryAddress, promoCode, specialNote } = req.body;

    if (!restaurantId || !items || !items.length) {
      return res.status(400).json({ error: 'Restaurant and items are required' });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });
    if (!restaurant.isOpen) return res.status(400).json({ error: 'Restaurant is currently closed' });

    // Calculate subtotal
    let subtotal = 0;
    const orderItems = items.map(item => {
      const menuItem = restaurant.menu.id(item.menuItemId);
      if (!menuItem || !menuItem.isAvailable) throw new Error(`Item "${item.name}" is not available`);
      subtotal += menuItem.price * item.quantity;
      return { menuItemId: item.menuItemId, name: menuItem.name, price: menuItem.price, quantity: item.quantity, emoji: menuItem.emoji };
    });

    if (subtotal < restaurant.minOrder) {
      return res.status(400).json({ error: `Minimum order is ৳${restaurant.minOrder}` });
    }

    // Apply promo
    let discount = 0;
    let deliveryFee = restaurant.deliveryFee;
    if (promoCode) {
      const promo = await Promo.findOne({ code: promoCode.toUpperCase(), isActive: true });
      if (promo && subtotal >= promo.minOrder && promo.usedCount < promo.usageLimit) {
        if (promo.type === 'percent') discount = Math.min(Math.round(subtotal * promo.value / 100), promo.maxDiscount);
        else if (promo.type === 'flat') discount = Math.min(promo.value, promo.maxDiscount);
        else if (promo.type === 'delivery') deliveryFee = 0;
        promo.usedCount += 1;
        await promo.save();
      }
    }

    const total = subtotal + deliveryFee - discount;

    const order = await Order.create({
      customer: req.user._id,
      restaurant: restaurantId,
      restaurantName: restaurant.name,
      restaurantEmoji: restaurant.emoji,
      items: orderItems,
      subtotal,
      deliveryFee,
      discount,
      total,
      paymentMethod: paymentMethod || 'cash',
      deliveryAddress: deliveryAddress || '',
      promoCode: promoCode || '',
      specialNote: specialNote || '',
      statusHistory: [{ status: 'pending', note: 'Order placed' }],
      estimatedDelivery: new Date(Date.now() + 35 * 60000), // 35 min from now
    });

    // Update restaurant stats
    restaurant.totalOrders += 1;
    restaurant.totalRevenue += total;
    await restaurant.save();

    // Update menu item sold counts
    for (const item of orderItems) {
      await Restaurant.updateOne(
        { _id: restaurantId, 'menu._id': item.menuItemId },
        { $inc: { 'menu.$.soldCount': item.quantity } }
      );
    }

    const populated = await Order.findById(order._id).populate('customer', 'name email phone').populate('restaurant', 'name emoji area');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ─── GET /api/orders ─── (customer: own orders | admin/owner: all)
router.get('/', protect, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    let filter = {};

    if (req.user.role === 'customer') filter.customer = req.user._id;
    else if (req.user.role === 'rider') filter.rider = req.user._id;
    // owner and admin see all

    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .populate('customer', 'name phone')
      .populate('restaurant', 'name emoji')
      .populate('rider', 'name phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(filter);
    res.json({ orders, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/orders/:id ───
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('restaurant', 'name emoji address phone')
      .populate('rider', 'name phone');

    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Customers can only see their own orders
    if (req.user.role === 'customer' && order.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── PATCH /api/orders/:id/status ─── (update order status)
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['pending', 'confirmed', 'preparing', 'on_the_way', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid status' });

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Permission checks
    if (req.user.role === 'customer' && status !== 'cancelled') {
      return res.status(403).json({ error: 'Customers can only cancel orders' });
    }
    if (req.user.role === 'customer' && order.status !== 'pending') {
      return res.status(400).json({ error: 'Order can only be cancelled before it is confirmed' });
    }

    order.status = status;
    order.statusHistory.push({ status, note: note || '' });
    if (status === 'delivered') order.deliveredAt = new Date();

    await order.save();
    res.json({ message: `Order status updated to ${status}`, order });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── PATCH /api/orders/:id/assign-rider ─── (assign rider to order)
router.patch('/:id/assign-rider', protect, requireRole('admin', 'owner'), async (req, res) => {
  try {
    const { riderId } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { rider: riderId, status: 'on_the_way', $push: { statusHistory: { status: 'on_the_way', note: 'Rider assigned' } } },
      { new: true }
    ).populate('rider', 'name phone');
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── DELETE /api/orders/:id ─── (admin only)
router.delete('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Order deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
