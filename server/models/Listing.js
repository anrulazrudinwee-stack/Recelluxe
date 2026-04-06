// ===================================
// LISTING MODEL (Phone Listings)
// ===================================

const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  // Seller Information
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  sellerRole: {
    type: String,
    enum: ['personal', 'vendor'],
    required: true
  },
  
  // Device Information
  brand: {
    type: String,
    required: [true, 'Brand is required'],
    enum: ['Apple', 'Samsung', 'Google', 'OnePlus', 'Xiaomi', 'Oppo', 'Vivo', 'Huawei', 'Other']
  },
  
  model: {
    type: String,
    required: [true, 'Model is required'],
    trim: true
  },
  
  storage: {
    type: String,
    required: [true, 'Storage capacity is required'],
    enum: ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB']
  },
  
  color: {
    type: String,
    trim: true
  },
  
  // Condition Information
  condition: {
    type: String,
    required: [true, 'Condition is required'],
    enum: ['Flawless', 'Good', 'Fair', 'Poor']
  },
  
  batteryHealth: {
    type: Number,
    min: 0,
    max: 100,
    required: [true, 'Battery health is required']
  },
  
  // Pricing
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  
  originalPrice: {
    type: Number
  },
  
  // Images
  images: [{
    type: String,
    required: true
  }],
  
  // Description
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  
  // Additional Details
  warranty: {
    hasWarranty: {
      type: Boolean,
      default: false
    },
    duration: {
      type: String,
      enum: ['7 days', '30 days', '90 days', '1 year']
    }
  },
  
  accessories: {
    hasBox: { type: Boolean, default: false },
    hasCharger: { type: Boolean, default: false },
    hasEarphones: { type: Boolean, default: false },
    other: [String]
  },
  
  // Status
  status: {
    type: String,
    enum: ['active', 'pending', 'sold', 'removed'],
    default: 'active'
  },
  
  // Metrics
  views: {
    type: Number,
    default: 0
  },
  
  favoriteCount: {
    type: Number,
    default: 0
  },

  // Saves — array of user IDs who saved this listing
  // savedBy.length gives the total save count
  savedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
  
}, {
  timestamps: true
});

// INDEX: For faster queries
listingSchema.index({ seller: 1, status: 1 });
listingSchema.index({ brand: 1, model: 1 });
listingSchema.index({ price: 1 });
listingSchema.index({ sellerRole: 1 });

// VIRTUAL: Get offer count
listingSchema.virtual('offerCount', {
  ref: 'Offer',
  localField: '_id',
  foreignField: 'listing',
  count: true
});

// METHOD: Increment view count (only call when viewer is not the owner)
listingSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// METHOD: Toggle save for a user — returns true if saved, false if unsaved
listingSchema.methods.toggleSave = function(userId) {
  const alreadySaved = this.savedBy.some(id => id.toString() === userId.toString());
  if (alreadySaved) {
    this.savedBy = this.savedBy.filter(id => id.toString() !== userId.toString());
    this.favoriteCount = Math.max(0, this.favoriteCount - 1);
  } else {
    this.savedBy.push(userId);
    this.favoriteCount += 1;
  }
  return this.save().then(() => !alreadySaved); // returns new saved state
};

module.exports = mongoose.model('Listing', listingSchema);