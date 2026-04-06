const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Listing = require('../models/Listing');
const Offer = require('../models/Offer');
const { protect } = require('../middleware/auth');


// GET all users
router.get('/users', protect, async (req, res) => {
  try {
    const users = await User.find().sort('-createdAt');
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET all listings
router.get('/listings', protect, async (req, res) => {
  try {
    const listings = await Listing.find()
      .populate('seller', 'name role profileImage')
      .sort('-createdAt');
    res.json({ success: true, data: listings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET all offers
router.get('/offers', protect, async (req, res) => {
  try {
    const offers = await Offer.find()
      .populate('buyer', 'name role')
      .populate('seller', 'name role')
      .populate('listing', 'title price')
      .sort('-createdAt');
    res.json({ success: true, data: offers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET all orders (using accepted offers as orders for now)
router.get('/orders', protect, async (req, res) => {
  try {
    const orders = await Offer.find({ status: 'accepted' })
      .populate('buyer', 'name role')
      .populate('seller', 'name role')
      .populate('listing', 'title price')
      .sort('-updatedAt');
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// BAN user
router.put('/users/:id/ban', protect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// UNBAN user
router.put('/users/:id/unban', protect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: true },
      { new: true }
    );
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE listing
router.delete('/listings/:id', protect, async (req, res) => {
  try {
    await Listing.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Listing deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;