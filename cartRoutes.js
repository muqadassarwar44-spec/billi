const express = require('express');
const router = express.Router();
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.json({ items: [], totalItems: 0, totalPrice: 0 });
    const totalItems = cart.items.reduce((sum, item) => sum + item.qty, 0);
    res.json({ items: cart.items, totalItems, totalPrice: cart.totalPrice });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { productId, quantity = 1, name, price } = req.body;
    let product = null;
    if (productId && productId.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(productId);
    }

    const itemName = product ? product.name : (name || 'Cosmetic Product');
    const itemPrice = product ? product.price : Number(price || 24.99);

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [], totalPrice: 0 });
    }

    const existing = cart.items.find(i =>
      (product && i.product?.toString() === product._id.toString()) || i.name === itemName
    );

    if (existing) {
      existing.qty += Number(quantity);
    } else {
      cart.items.push({
        product: product ? product._id : undefined,
        name: itemName,
        qty: Number(quantity),
        price: itemPrice
      });
    }

    cart.totalPrice = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    await cart.save();
    res.json({ message: 'Added to cart', cart });
  } catch (err) {
    next(err);
  }
});

router.delete('/:itemId', async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Cart not found' });
    cart.items = cart.items.filter(i => i._id.toString() !== req.params.itemId);
    cart.totalPrice = cart.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    await cart.save();
    res.json({ message: 'Item removed', cart });
  } catch (err) {
    next(err);
  }
});

module.exports = router;