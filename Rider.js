const mongoose = require('mongoose');

const riderSchema = new mongoose.Schema({
  user:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  isOnline:      { type: Boolean, default: false },
  zone:          { type: String, default: 'Dhaka' },
  currentLocation: {
    lat:  { type: Number, default: 23.7808 },
    lng:  { type: Number, default: 90.4027 },
  },
  activeOrder:   { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
  totalDeliveries: { type: Number, default: 0 },
  totalEarnings:   { type: Number, default: 0 },
  todayDeliveries: { type: Number, default: 0 },
  todayEarnings:   { type: Number, default: 0 },
  rating:          { type: Number, default: 5.0, min: 0, max: 5 },
  ratingCount:     { type: Number, default: 0 },
  vehicle:         { type: String, enum: ['bicycle', 'motorcycle', 'car'], default: 'motorcycle' },
}, { timestamps: true });

module.exports = mongoose.model('Rider', riderSchema);
