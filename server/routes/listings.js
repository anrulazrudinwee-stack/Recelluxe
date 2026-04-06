// ===================================
// LISTINGS ROUTES
// ===================================

const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Listing = require('../models/Listing');
const { protect } = require('../middleware/auth');

// =====================
// @route   GET /api/listings
// @desc    Get all listings (filtered by user role)
// @access  Public
// =====================
router.get('/', async (req, res) => {
  try {
    const { 
      brand, 
      minPrice, 
      maxPrice, 
      condition, 
      storage,
      search,
      sort = '-createdAt',
      page = 1,
      limit = 12
    } = req.query;
    
    // Build query
    let query = { status: 'active' };
    
    // IMPORTANT: Filter based on user role
    // Personal users see only vendor listings
    // Vendors see only personal user listings
    const { userRole } = req.query;
    console.log('Received userRole:', userRole);
    console.log('Query filters:', query);

    if (userRole) {
      if (userRole === 'personal') {
        query.sellerRole = 'vendor';
      } else if (userRole === 'vendor') {
        query.sellerRole = 'personal';
      }
    }

    console.log('Final query:', query);

    // Apply filters
    if (brand) query.brand = brand;
    if (condition) query.condition = condition;
    if (storage) query.storage = storage;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    
    // Search in title and description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { model: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Execute query with pagination
    const listings = await Listing.find(query)
      .populate('seller', 'name businessName rating profileImage')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    // Get total count for pagination
    const count = await Listing.countDocuments(query);
    
    res.json({
      success: true,
      data: listings,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
    
  } catch (error) {
    console.error('Get listings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching listings',
      error: error.message
    });
  }
});

// =====================
// @route   GET /api/listings/saved/me
// @desc    Get all listings saved by current user
// @access  Private
// NOTE: This must be defined BEFORE /:id so Express doesn't
//       treat "saved" as an id parameter
// =====================
router.get('/saved/me', protect, async (req, res) => {
  try {
    const listings = await Listing.find({
      savedBy: req.user._id,
      status: 'active'
    }).populate('seller', 'name profileImage role rating');

    res.json({ success: true, data: listings });
  } catch (error) {
    console.error('Error fetching saved listings:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// =====================
// @route   GET /api/listings/my/listings
// @desc    Get current user's listings
// @access  Private
// NOTE: Also must be before /:id for the same reason
// =====================
router.get('/my/listings', protect, async (req, res) => {
  try {
    const { status, sort = '-createdAt' } = req.query;
    
    let query = { seller: req.user.id };
    if (status) query.status = status;
    
    const listings = await Listing.find(query)
      .sort(sort)
      .populate('seller', 'name businessName profileImage');
    
    res.json({
      success: true,
      data: listings
    });
    
  } catch (error) {
    console.error('Get my listings error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching your listings',
      error: error.message
    });
  }
});

// =====================
// @route   GET /api/listings/:id
// @desc    Get single listing by ID
// @access  Public
// =====================
router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate('seller', 'name businessName email phone rating profileImage role');
    
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }

    // NOTE: View increment is now handled by PUT /:id/view on the frontend
    // so we don't increment here anymore (avoids counting owner's own views)
    
    res.json({
      success: true,
      data: listing
    });
    
  } catch (error) {
    console.error('Get listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching listing',
      error: error.message
    });
  }
});

// =====================
// @route   PUT /api/listings/:id/view
// @desc    Increment view count — called from frontend, skips owner
// @access  Public
// =====================
router.put('/:id/view', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    await listing.incrementViews();

    res.json({ success: true, views: listing.views });
  } catch (error) {
    console.error('Error incrementing views:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// =====================
// @route   PUT /api/listings/:id/save
// @desc    Toggle save/unsave a listing for current user
// @access  Private
// =====================
router.put('/:id/save', protect, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    // Prevent saving your own listing
    if (listing.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({ 
        success: false, 
        message: 'You cannot save your own listing' 
      });
    }

    const isSaved = await listing.toggleSave(req.user._id);

    res.json({
      success: true,
      isSaved,
      favoriteCount: listing.favoriteCount
    });
  } catch (error) {
    console.error('Error toggling save:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// =====================
// @route   POST /api/listings
// @desc    Create a new listing
// @access  Private
// =====================
router.post('/', protect, [
  body('brand').notEmpty().withMessage('Brand is required'),
  body('model').notEmpty().withMessage('Model is required'),
  body('storage').notEmpty().withMessage('Storage is required'),
  body('condition').notEmpty().withMessage('Condition is required'),
  body('batteryHealth').isInt({ min: 0, max: 100 }).withMessage('Battery health must be between 0-100'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }
    
    const {
      brand, model, storage, color, condition, batteryHealth,
      price, originalPrice, images, title, description, warranty, accessories
    } = req.body;
    
    const listing = await Listing.create({
      seller: req.user.id,
      sellerRole: req.user.role,
      status: 'active',
      brand, model, storage, color, condition, batteryHealth,
      price, originalPrice,
      images: images || ['https://via.placeholder.com/400'],
      title, description, warranty, accessories
    });
    
    await listing.populate('seller', 'name businessName profileImage');
    
    res.status(201).json({
      success: true,
      message: 'Listing created successfully',
      data: listing
    });
    
  } catch (error) {
    console.error('Create listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating listing',
      error: error.message
    });
  }
});

// =====================
// @route   PUT /api/listings/:id
// @desc    Update a listing
// @access  Private (Owner only)
// =====================
router.put('/:id', protect, async (req, res) => {
  try {
    let listing = await Listing.findById(req.params.id);
    
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }
    
    if (listing.seller.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this listing'
      });
    }
    
    listing = await Listing.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('seller', 'name businessName profileImage');
    
    res.json({
      success: true,
      message: 'Listing updated successfully',
      data: listing
    });
    
  } catch (error) {
    console.error('Update listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating listing',
      error: error.message
    });
  }
});

// =====================
// @route   DELETE /api/listings/:id
// @desc    Delete a listing
// @access  Private (Owner only)
// =====================
router.delete('/:id', protect, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Listing not found'
      });
    }
    
    if (listing.seller.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this listing'
      });
    }
    
    // Soft delete
    listing.status = 'removed';
    await listing.save();
    
    res.json({
      success: true,
      message: 'Listing removed successfully'
    });
    
  } catch (error) {
    console.error('Delete listing error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting listing',
      error: error.message
    });
  }
});

module.exports = router;