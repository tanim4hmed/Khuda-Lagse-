const router = require('express').Router();
const User = require('../models/User');
const { protect, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

// ─── GET /api/users/addresses ───
router.get('/addresses', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('addresses');
    res.json(user.addresses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/users/addresses ─── (add address)
router.post('/addresses', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.addresses.length >= 5) return res.status(400).json({ error: 'Maximum 5 addresses allowed' });
    user.addresses.push(req.body);
    await user.save();
    res.status(201).json(user.addresses);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ─── DELETE /api/users/addresses/:addrId ───
router.delete('/addresses/:addrId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.addresses = user.addresses.filter(a => a._id.toString() !== req.params.addrId);
    await user.save();
    res.json(user.addresses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/users/favourites/:restId ─── (toggle favourite)
router.post('/favourites/:restId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const restId = req.params.restId;
    const idx = user.favouriteRestaurants.indexOf(restId);
    if (idx > -1) {
      user.favouriteRestaurants.splice(idx, 1);
      await user.save();
      return res.json({ saved: false, message: 'Removed from favourites' });
    }
    user.favouriteRestaurants.push(restId);
    await user.save();
    res.json({ saved: true, message: 'Added to favourites' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/users/favourites ───
router.get('/favourites', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('favouriteRestaurants', 'name emoji rating deliveryTime area isOpen');
    res.json(user.favouriteRestaurants);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/users/avatar ─── (upload avatar)
router.post('/avatar', protect, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const url = `/uploads/${req.file.filename}`;
    await User.findByIdAndUpdate(req.user._id, { avatar: url });
    res.json({ avatar: url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/users ─── (admin: all users)
router.get('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const filter = role ? { role } : {};
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await User.countDocuments(filter);
    res.json({ users, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── PATCH /api/users/:id/ban ─── (admin: ban user)
router.patch('/:id/ban', protect, requireRole('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ error: 'Cannot ban an admin' });
    user.isActive = !user.isActive;
    await user.save();
    res.json({ isActive: user.isActive, message: `User ${user.isActive ? 'unbanned' : 'banned'}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
