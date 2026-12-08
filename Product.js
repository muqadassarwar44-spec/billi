const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  price: { type: Number, required: true },
  comparePrice: Number,
  category: String,
  stock: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  images: [{ url: String }],
  colors: [{ name: String, hex: String }],
  featured: { type: Boolean, default: false },
  newArrival: { type: Boolean, default: false },
  sale: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);