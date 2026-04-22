const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItemId:  { type: mongoose.Schema.Types.ObjectId },
  name:        { type: String, required: true },
  price:       { type: Number, required: true },
  quantity:    { type: Number, required: true, min: 1 },
  emoji:       { type: String, default: '🍽️' },
});

const orderSchema = new mongoose.Schema({
  orderId:        { type: String, unique: true },
  customer:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurant:     { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  restaurantName: { type: String },
  restaurantEmoji:{ type: String, default: '🍽️' },
  rider:          { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  items:          [orderItemSchema],
  subtotal:       { type: Number, required: true },
  deliveryFee:    { type: Number, default: 30 },
  discount:       { type: Number, default: 0 },
  total:          { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'on_the_way', 'delivered', 'cancelled'],
    default: 'pending'
  },
  paymentMethod:  { type: String, enum: ['cash', 'bkash', 'nagad', 'card'], default: 'cash' },
  promoCode:      { type: String, default: '' },
  deliveryAddress:{ type: String, default: '' },
  specialNote:    { type: String, default: '' },
  statusHistory: [{
    status:    String,
    updatedAt: { type: Date, default: Date.now },
    note:      String,
  }],
  estimatedDelivery: { type: Date },
  deliveredAt:    { type: Date },
}, { timestamps: true });

// Auto-generate orderId before save
orderSchema.pre('save', async function (next) {
  if (!this.orderId) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderId = `KL-${20000 + count + 1}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
