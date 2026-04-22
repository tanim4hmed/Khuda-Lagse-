const mongoose = require('mongoose');

const promoSchema = new mongoose.Schema({
  code:        { type: String, required: true, unique: true, uppercase: true, trim: true },
  description: { type: String, required: true },
  type:        { type: String, enum: ['percent', 'flat', 'delivery'], required: true },
  value:       { type: Number, required: true },
  maxDiscount: { type: Number, default: 9999 },
  minOrder:    { type: Number, default: 0 },
  usageLimit:  { type: Number, default: 9999 },
  usedCount:   { type: Number, default: 0 },
  isActive:    { type: Boolean, default: true },
  expiresAt:   { type: Date, default: null },
}, { timestamps: true });

module.exports = mongoose.model('Promo', promoSchema);
