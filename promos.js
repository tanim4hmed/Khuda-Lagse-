const router = require('express').Router();
const Promo = require('../models/Promo');
const { protect, requireRole } = require('../middleware/auth');

// ─── GET /api/promos ─── (public: active promos)
router.get('/', async (req, res) => {
  try {
    const promos = await Promo.find({ isActive: true }).select('-usageLimit -usedCount');
    res.json(promos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/promos/validate ─── (check if promo is valid)
router.post('/validate', protect, async (req, res) => {
  try {
    const { code, orderTotal } = req.body;
    if (!code) return res.status(400).json({ error: 'Promo code required' });

    const promo = await Promo.findOne({ code: code.toUpperCase(), isActive: true });
    if (!promo) return res.status(404).json({ valid: false, error: 'Invalid promo code' });
    if (promo.usedCount >= promo.usageLimit) return res.status(400).json({ valid: false, error: 'Promo code has expired' });
    if (promo.expiresAt && new Date() > promo.expiresAt) return res.status(400).json({ valid: false, error: 'Promo code has expired' });
    if (orderTotal < promo.minOrder) return res.status(400).json({ valid: false, error: `Minimum order ৳${promo.minOrder} required` });

    let discount = 0;
    let deliveryFree = false;
    if (promo.type === 'percent') discount = Math.min(Math.round(orderTotal * promo.value / 100), promo.maxDiscount);
    else if (promo.type === 'flat') discount = Math.min(promo.value, promo.maxDiscount);
    else if (promo.type === 'delivery') deliveryFree = true;

    res.json({ valid: true, discount, deliveryFree, promo: { code: promo.code, description: promo.description, type: promo.type, value: promo.value } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/promos ─── (admin: create promo)
router.post('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const promo = await Promo.create(req.body);
    res.status(201).json(promo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ─── PUT /api/promos/:id ─── (admin: update)
router.put('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const promo = await Promo.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!promo) return res.status(404).json({ error: 'Promo not found' });
    res.json(promo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ─── DELETE /api/promos/:id ─── (admin only)
router.delete('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    await Promo.findByIdAndDelete(req.params.id);
    res.json({ message: 'Promo deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
