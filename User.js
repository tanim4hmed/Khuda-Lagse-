const mongoose = require('mongoose');

const addressSchema = new mongoose.Schema({
  label:  { type: String, default: 'Home' },
  street: { type: String, required: true },
  area:   { type: String, required: true },
  city:   { type: String, default: 'Dhaka' },
  isDefault: { type: Boolean, default: false }
});

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  phone:    { type: String, default: '' },
  role:     { type: String, enum: ['customer', 'owner', 'rider', 'admin'], default: 'customer' },
  avatar:   { type: String, default: '' },
  addresses: [addressSchema],
  favouriteRestaurants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Remove password from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
