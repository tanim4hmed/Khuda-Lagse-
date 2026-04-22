const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  description: { type: String, default: '' },
  price:       { type: Number, required: true, min: 0 },
  category:    { type: String, default: 'Main' },
  emoji:       { type: String, default: '🍽️' },
  image:       { type: String, default: '' },
  isVeg:       { type: Boolean, default: false },
  isPopular:   { type: Boolean, default: false },
  isAvailable: { type: Boolean, default: true },
  soldCount:   { type: Number, default: 0 },
});

const restaurantSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  category:     { type: String, required: true },
  emoji:        { type: String, default: '🍽️' },
  coverImage:   { type: String, default: '' },
  description:  { type: String, default: '' },
  address:      { type: String, default: '' },
  area:         { type: String, default: 'Dhaka' },
  tags:         [String],
  rating:       { type: Number, default: 4.0, min: 0, max: 5 },
  reviewCount:  { type: Number, default: 0 },
  deliveryTime: { type: String, default: '30-45' },
  deliveryFee:  { type: Number, default: 30 },
  minOrder:     { type: Number, default: 150 },
  isOpen:       { type: Boolean, default: true },
  owner:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  menu:         [menuItemSchema],
  totalOrders:  { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Restaurant', restaurantSchema);
