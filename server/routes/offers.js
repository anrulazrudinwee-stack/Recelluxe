// ===================================
// OFFERS ROUTES
// ===================================

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Offer = require('../models/Offer');
const Listing = require('../models/Listing');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');

// =====================
// @route   POST /api/offers
// @desc    Create a new offer
// @access  Private
// =====================
router.post('/', protect, [
  body('listingId').notEmpty().withMessage('Listing ID is required'),
  body('offeredPrice').isFloat({ min: 0 }).withMessage('Offered price must be positive')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    
    const { listingId, offeredPrice, message } = req.body;
    
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }
    
    if (listing.status !== 'active') {
      return res.status(400).json({ success: false, message: 'This listing is no longer available' });
    }
    
    if (listing.seller.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot make offer on your own listing' });
    }

    if (listing.sellerRole === 'personal' && req.user.role === 'personal') {
      return res.status(400).json({ 
        success: false, 
        message: 'Personal users cannot make offers on other personal users\' listings.' 
      });
    }

    if (listing.sellerRole === 'vendor' && req.user.role === 'vendor') {
      return res.status(400).json({ 
        success: false, 
        message: 'Vendors cannot make offers on other vendors\' listings.' 
      });
    }
    
    const offer = await Offer.create({
      listing: listingId,
      buyer: req.user.id,
      seller: listing.seller,
      originalPrice: listing.price,
      offeredPrice,
      message
    });
    
    await offer.populate([
      { path: 'buyer', select: 'name email profileImage' },
      { path: 'seller', select: 'name businessName email' },
      { path: 'listing', select: 'title brand model price images' }
    ]);
    
    res.status(201).json({
      success: true,
      message: 'Offer sent successfully',
      data: offer
    });
    
  } catch (error) {
    console.error('Create offer error:', error);
    res.status(500).json({ success: false, message: 'Error creating offer', error: error.message });
  }
});

// =====================
// @route   GET /api/offers/received
// @desc    Get offers received (for sellers)
// @access  Private
// =====================
router.get('/received', protect, async (req, res) => {
  try {
    // Return ALL offers received, not just pending ones
    const offers = await Offer.find({ seller: req.user.id })
      .populate('buyer', 'name email profileImage role')
      .populate('listing', 'title brand model price images')
      .sort('-createdAt');
    
    res.json({ success: true, data: offers });
    
  } catch (error) {
    console.error('Get received offers error:', error);
    res.status(500).json({ success: false, message: 'Error fetching offers', error: error.message });
  }
});

// =====================
// @route   GET /api/offers/made
// @desc    Get offers made (for buyers)
// @access  Private
// =====================
router.get('/made', protect, async (req, res) => {
  try {
    const offers = await Offer.getOffersByBuyer(req.user.id);
    res.json({ success: true, data: offers });
    
  } catch (error) {
    console.error('Get made offers error:', error);
    res.status(500).json({ success: false, message: 'Error fetching offers', error: error.message });
  }
});

// =====================
// @route   PUT /api/offers/:id/accept
// @desc    Accept an offer — auto-creates an Order
// @access  Private (Seller only)
// =====================
router.put('/:id/accept', protect, async (req, res) => {
  try {
    // Fetch WITHOUT populate first so this.listing is a plain ObjectId
    // This is required for offer.accept() to correctly update the listing status
    const offerRaw = await Offer.findById(req.params.id);

    if (!offerRaw) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }

    if (offerRaw.seller.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (offerRaw.status !== 'pending') {
      return res.status(400).json({ success: false, message: `Offer is already ${offerRaw.status}` });
    }

    // Save listing ID before any populate
    const listingId = offerRaw.listing;
    const buyerId = offerRaw.buyer;
    const sellerId = offerRaw.seller;

    // Accept the offer (sets status + marks listing as pending via plain ObjectId)
    await offerRaw.accept();

    // DEBUG — log what we're rejecting
    console.log('=== AUTO-REJECT DEBUG ===');
    console.log('Accepted offer ID:', offerRaw._id.toString());
    console.log('Listing ID:', listingId.toString());
    const pendingOthers = await Offer.find({
      listing: listingId,
      _id: { $ne: offerRaw._id },
      status: 'pending'
    });
    console.log('Other pending offers found:', pendingOthers.length);
    pendingOthers.forEach(o => console.log(' -', o._id.toString(), 'buyer:', o.buyer.toString()));

    // Auto-reject all other pending offers on the same listing
    const rejectResult = await Offer.updateMany(
      {
        listing: listingId,
        _id: { $ne: offerRaw._id },
        status: 'pending'
      },
      {
        status: 'rejected',
        respondedAt: new Date(),
        sellerResponse: 'Another offer was accepted for this listing.'
      }
    );
    console.log('Rejected count:', rejectResult.modifiedCount);
    console.log('=========================');

    // Now populate for the response
    const offer = await Offer.findById(offerRaw._id)
      .populate('listing')
      .populate('buyer', 'name email phone profileImage')
      .populate('seller', 'name email phone profileImage');

    // Auto-create Order from the accepted offer
    const order = await Order.create({
      offer: offer._id,
      listing: listingId,
      buyer: buyerId,
      seller: sellerId,
      originalPrice: offer.originalPrice,
      finalPrice: offer.offeredPrice,
    });

    await order.populate([
      { path: 'listing', select: 'title brand model images price' },
      { path: 'buyer', select: 'name email phone profileImage' },
      { path: 'seller', select: 'name email phone profileImage' }
    ]);
    
    res.json({
      success: true,
      message: 'Offer accepted! Order created.',
      data: {
        offer,
        order  // return order so frontend can redirect to confirmation page
      }
    });
    
  } catch (error) {
    console.error('Accept offer error:', error);
    res.status(500).json({ success: false, message: 'Error accepting offer', error: error.message });
  }
});

// =====================
// @route   PUT /api/offers/:id/reject
// @desc    Reject an offer
// @access  Private (Seller only)
// =====================
router.put('/:id/reject', protect, async (req, res) => {
  try {
    const { message } = req.body;
    const offer = await Offer.findById(req.params.id);
    
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }
    
    if (offer.seller.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    await offer.reject(message);
    
    res.json({ success: true, message: 'Offer rejected', data: offer });
    
  } catch (error) {
    console.error('Reject offer error:', error);
    res.status(500).json({ success: false, message: 'Error rejecting offer', error: error.message });
  }
});

// =====================
// @route   PUT /api/offers/:id/counter
// @desc    Counter an offer
// @access  Private (Seller only)
// =====================
router.put('/:id/counter', protect, [
  body('counterPrice').isFloat({ min: 0 }).withMessage('Counter price must be positive')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    
    const { counterPrice, message } = req.body;
    const offer = await Offer.findById(req.params.id);
    
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }
    
    if (offer.seller.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    
    await offer.counter(counterPrice, message);
    await offer.populate([
      { path: 'buyer', select: 'name email' },
      { path: 'listing', select: 'title price' }
    ]);
    
    res.json({ success: true, message: 'Counter offer sent', data: offer });
    
  } catch (error) {
    console.error('Counter offer error:', error);
    res.status(500).json({ success: false, message: 'Error sending counter offer', error: error.message });
  }
});

module.exports = router;