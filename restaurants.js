const router = require('express').Router();
const Restaurant = require('../models/Restaurant');
const { protect, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

// ─── GET /api/restaurants ─── (public)
router.get('/', async (req, res) => {
  try {
    const { category, area, search, open } = req.query;
    let filter = {};
    if (category) filter.category = category;
    if (area) filter.area = new RegExp(area, 'i');
    if (open === 'true') filter.isOpen = true;
    if (search) filter.$or = [
      { name: new RegExp(search, 'i') },
      { tags: new RegExp(search, 'i') },
      { category: new RegExp(search, 'i') },
    ];
    const restaurants = await Restaurant.find(filter).select('-menu.soldCount').sort({ rating: -1 });
    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/restaurants/:id ─── (public)
router.get('/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/restaurants ─── (admin only)
router.post('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const restaurant = await Restaurant.create(req.body);
    res.status(201).json(restaurant);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ─── PUT /api/restaurants/:id ─── (owner or admin)
router.put('/:id', protect, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });
    res.json(restaurant);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ─── PATCH /api/restaurants/:id/toggle ─── (toggle open/closed)
router.patch('/:id/toggle', protect, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });
    restaurant.isOpen = !restaurant.isOpen;
    await restaurant.save();
    res.json({ isOpen: restaurant.isOpen, message: `Restaurant is now ${restaurant.isOpen ? 'OPEN' : 'CLOSED'}` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/restaurants/:id/menu ─── (add menu item)
router.post('/:id/menu', protect, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });
    restaurant.menu.push(req.body);
    await restaurant.save();
    res.status(201).json(restaurant.menu[restaurant.menu.length - 1]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ─── PUT /api/restaurants/:id/menu/:itemId ─── (update menu item)
router.put('/:id/menu/:itemId', protect, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ error: 'Restaurant not found' });
    const item = restaurant.menu.id(req.params.itemId);
    if (!item) return res.status(404).json({ error: 'Menu item not found' });
    Object.assign(item, req.body);
    await restaurant.save();
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ─── DELETE /api/restaurants/:id/menu/:itemId ───
router.delete('/:id/menu/:itemId', protect, requireRole('owner', 'admin'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    restaurant.menu = restaurant.menu.filter(i => i._id.toString() !== req.params.itemId);
    await restaurant.save();
    res.json({ message: 'Menu item deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/restaurants/:id/cover ─── (upload cover image)
router.post('/:id/cover', protect, requireRole('owner', 'admin'), upload.single('cover'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const url = `/uploads/${req.file.filename}`;
    await Restaurant.findByIdAndUpdate(req.params.id, { coverImage: url });
    res.json({ coverImage: url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
