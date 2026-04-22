const bcrypt = require('bcryptjs');

// Seed demo data only if collections are empty
const seed = async () => {
  try {
    const User = require('../models/User');
    const Restaurant = require('../models/Restaurant');
    const Promo = require('../models/Promo');

    const userCount = await User.countDocuments();
    if (userCount > 0) return; // Already seeded

    console.log('🌱 Seeding demo data...');

    // ── USERS ──
    const hashedPass = await bcrypt.hash('demo123', 10);
    await User.insertMany([
      { name: 'Rahim Bhai', email: 'demo@khuda.com', password: hashedPass, phone: '01700000001', role: 'customer' },
      { name: 'Restaurant Owner', email: 'owner@owner.com', password: await bcrypt.hash('owner123', 10), phone: '01700000002', role: 'owner' },
      { name: 'Mizan Rider', email: 'rider@rider.com', password: await bcrypt.hash('rider123', 10), phone: '01700000003', role: 'rider' },
      { name: 'Super Admin', email: 'admin@admin.com', password: await bcrypt.hash('admin123', 10), phone: '01700000004', role: 'admin' },
    ]);

    // ── RESTAURANTS ──
    await Restaurant.insertMany([
      {
        name: 'Star Biryani House', category: 'Biryani', emoji: '🍛',
        rating: 4.8, reviewCount: 2341, deliveryTime: '25-35', deliveryFee: 30, minOrder: 150,
        isOpen: true, area: 'Kafrul', tags: ['Biryani', 'Kacchi', 'Tehari'],
        address: '12 Mirpur Road, Kafrul, Dhaka-1216',
        description: 'Authentic Bangladeshi biryani made with traditional recipes since 1972.',
        menu: [
          { name: 'Kacchi Biryani (Full)', description: 'Tender mutton, aromatic basmati, boiled egg', price: 280, category: 'Biryani', emoji: '🍛', isVeg: false, isPopular: true, isAvailable: true },
          { name: 'Kacchi Biryani (Half)', description: 'Half portion with one piece mutton', price: 160, category: 'Biryani', emoji: '🍛', isVeg: false, isAvailable: true },
          { name: 'Chicken Biryani', description: 'Fragrant rice with spiced chicken', price: 200, category: 'Biryani', emoji: '🍗', isVeg: false, isAvailable: true },
          { name: 'Borhani (Large)', description: 'Spiced yogurt drink', price: 40, category: 'Drinks', emoji: '🥤', isVeg: true, isAvailable: true },
          { name: 'Firni', description: 'Traditional Bengali dessert', price: 50, category: 'Desserts', emoji: '🍮', isVeg: true, isAvailable: true },
        ]
      },
      {
        name: "Brothers' Kebab", category: 'BBQ', emoji: '🔥',
        rating: 4.7, reviewCount: 1892, deliveryTime: '20-30', deliveryFee: 30, minOrder: 200,
        isOpen: true, area: 'Dhanmondi', tags: ['BBQ', 'Kebab', 'Tikka'],
        address: '45 Satmasjid Road, Dhanmondi, Dhaka-1209',
        description: 'Best kebabs in Dhanmondi — grilled fresh to order.',
        menu: [
          { name: 'Shami Kebab (6pcs)', description: 'Minced beef with spices', price: 180, category: 'Kebabs', emoji: '🥩', isVeg: false, isPopular: true, isAvailable: true },
          { name: 'Chicken Tikka', description: 'Marinated chicken in tandoor', price: 220, category: 'Kebabs', emoji: '🍗', isVeg: false, isAvailable: true },
          { name: 'Seekh Kebab (4pcs)', description: 'Minced lamb on skewers', price: 200, category: 'Kebabs', emoji: '🍢', isVeg: false, isAvailable: true },
          { name: 'Naan Bread', description: 'Freshly baked naan', price: 30, category: 'Extras', emoji: '🫓', isVeg: true, isAvailable: true },
        ]
      },
      {
        name: 'Pizza Palace BD', category: 'Pizza', emoji: '🍕',
        rating: 4.5, reviewCount: 1456, deliveryTime: '30-45', deliveryFee: 40, minOrder: 250,
        isOpen: true, area: 'Gulshan', tags: ['Pizza', 'Fast Food', 'Italian'],
        address: 'Road 11, Gulshan-1, Dhaka-1212',
        description: 'Premium pizzas made with imported ingredients.',
        menu: [
          { name: 'Chicken BBQ Pizza (M)', description: 'Grilled chicken, BBQ sauce, mozzarella', price: 350, category: 'Pizzas', emoji: '🍕', isVeg: false, isPopular: true, isAvailable: true },
          { name: 'Veggie Supreme (M)', description: 'Fresh vegetables on tomato base', price: 280, category: 'Pizzas', emoji: '🍕', isVeg: true, isAvailable: true },
          { name: 'Garlic Bread (6pcs)', description: 'Toasted with garlic butter', price: 80, category: 'Sides', emoji: '🍞', isVeg: true, isAvailable: true },
        ]
      },
      {
        name: 'Dhaka Burger House', category: 'Fast Food', emoji: '🍔',
        rating: 4.4, reviewCount: 2103, deliveryTime: '15-25', deliveryFee: 25, minOrder: 120,
        isOpen: true, area: 'Mirpur', tags: ['Burger', 'Fast Food', 'Chicken'],
        address: '77 Mirpur-10, Dhaka-1216',
        description: 'Smash burgers that will change your life.',
        menu: [
          { name: 'Double Smash Burger', description: 'Two smashed patties, cheese, secret sauce', price: 250, category: 'Burgers', emoji: '🍔', isVeg: false, isPopular: true, isAvailable: true },
          { name: 'Crispy Chicken Burger', description: 'Fried chicken fillet, lettuce, mayo', price: 180, category: 'Burgers', emoji: '🍗', isVeg: false, isAvailable: true },
          { name: 'Crispy Fries (Regular)', description: 'Golden, salted fries', price: 60, category: 'Sides', emoji: '🍟', isVeg: true, isPopular: true, isAvailable: true },
          { name: 'Chocolate Milkshake', description: 'Thick chocolate milkshake', price: 120, category: 'Drinks', emoji: '🥤', isVeg: true, isAvailable: true },
        ]
      },
      {
        name: 'Pitha Ghar', category: 'Deshi', emoji: '🍲',
        rating: 4.9, reviewCount: 654, deliveryTime: '30-45', deliveryFee: 30, minOrder: 100,
        isOpen: true, area: 'Old Dhaka', tags: ['Deshi', 'Home Food', 'Pitha'],
        address: '23 Shakhari Bazar, Old Dhaka',
        description: 'Authentic home-style Bangladeshi food — just like Ma cooked.',
        menu: [
          { name: 'Macher Jhol (Rui)', description: 'Fresh Rui fish in light curry', price: 180, category: 'Main', emoji: '🐟', isVeg: false, isPopular: true, isAvailable: true },
          { name: 'Dal Khichuri', description: 'Lentil rice with ghee', price: 120, category: 'Main', emoji: '🍚', isVeg: true, isAvailable: true },
          { name: 'Shorshe Ilish', description: 'Hilsa in mustard sauce', price: 350, category: 'Main', emoji: '🐟', isVeg: false, isPopular: true, isAvailable: true },
          { name: 'Chitoi Pitha (6pcs)', description: 'Steamed rice cakes', price: 80, category: 'Pitha', emoji: '🫓', isVeg: true, isAvailable: true },
        ]
      },
    ]);

    // ── PROMOS ──
    await Promo.insertMany([
      { code: 'KHUDA50', description: '50% off first order (max ৳100)', type: 'percent', value: 50, maxDiscount: 100, minOrder: 0, isActive: true },
      { code: 'WELCOME30', description: '৳30 off orders above ৳200', type: 'flat', value: 30, maxDiscount: 30, minOrder: 200, isActive: true },
      { code: 'FREESHIP', description: 'Free delivery on any order', type: 'delivery', value: 999, maxDiscount: 999, minOrder: 0, isActive: true },
      { code: 'EKUSHE', description: '৳150 off on orders ৳500+', type: 'flat', value: 150, maxDiscount: 150, minOrder: 500, isActive: true },
      { code: 'BKASH20', description: '20% cashback via bKash (max ৳80)', type: 'percent', value: 20, maxDiscount: 80, minOrder: 150, isActive: true },
    ]);

    console.log('✅ Demo data seeded successfully!');
    console.log('   👤 demo@khuda.com / demo123');
    console.log('   🏪 owner@owner.com / owner123');
    console.log('   🛵 rider@rider.com / rider123');
    console.log('   🛡️ admin@admin.com / admin123');

  } catch (err) {
    console.error('❌ Seed error:', err.message);
  }
};

module.exports = seed;
