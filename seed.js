const mongoose = require('mongoose');
const User = require('../backend/models/User');
const Product = require('../backend/models/Product');
require('dotenv').config();

const seed = async () => {
  try {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is missing in .env');
    await mongoose.connect(process.env.MONGODB_URI);
    await User.deleteMany({});
    await Product.deleteMany({});

    await User.create({ name: 'Admin', email: 'admin@bille.com', password: 'admin123', role: 'admin' });

    await Product.insertMany([
      { name: 'Velvet Matte Lipstick', price: 24.99, category: 'Lipstick', stock: 100, featured: true },
      { name: 'Silk Foundation SPF30', price: 39.99, category: 'Foundation', stock: 100, featured: true },
      { name: 'Sunset Eyeshadow Palette', price: 49.99, category: 'Eyeshadow', stock: 75, featured: true },
      { name: 'Volume Boost Mascara', price: 19.99, category: 'Mascara', stock: 120, featured: true }
    ]);

    console.log('âœ… Database seeded!');
    process.exit(0);
  } catch (e) {
    console.error('âŒ Seed error:', e.message);
    process.exit(1);
  }
};
seed();