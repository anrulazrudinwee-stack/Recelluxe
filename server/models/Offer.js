// ===================================
// OFFER MODEL (Counter-Offers)
// ===================================

const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema({
  // Listing Reference
  listing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: true
  },
  
  // Buyer Information (who made the offer)
  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Seller Information (who receives the offer)
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Offer Details
  originalPrice: {
    type: Number,
    required: true // The listing's asking price
  },
  
  offeredPrice: {
    type: Number,
    required: [true, 'Offered price is required'],
    min: [0, 'Offered price cannot be negative']
  },
  
  // Optional Message
  message: {
    type: String,
    maxlength: [500, 'Message cannot exceed 500 characters'],
    trim: true
  },
  
  // Status
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'countered', 'expired'],
    default: 'pending'
  },
  
  // Counter-offer from seller (optional)
  counterOffer: {
    price: {
      type: Number,
      min: 0
    },
    message: {
      type: String,
      maxlength: 500
    },
    createdAt: {
      type: Date
    }
  },
  
  // Expiration
  expiresAt: {
    type: Date,
    default: function() {
      // Offers expire after 7 days
      return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    }
  },
  
  // Response tracking
  respondedAt: {
    type: Date
  },
  
  sellerResponse: {
    type: String,
    maxlength: 500
  }
  
}, {
  timestamps: true
});

// INDEX: For faster queries
offerSchema.index({ listing: 1, status: 1 });
offerSchema.index({ buyer: 1, status: 1 });
offerSchema.index({ seller: 1, status: 1 });
offerSchema.index({ expiresAt: 1 });

// MIDDLEWARE: Check if offer is expired
offerSchema.pre('save', function(next) {
  if (this.expiresAt < new Date() && this.status === 'pending') {
    this.status = 'expired';
  }
  next();
});

// METHOD: Accept offer
offerSchema.methods.accept = async function() {
  this.status = 'accepted';
  this.respondedAt = new Date();
  
  // Update listing status to pending (not active anymore)
  const Listing = mongoose.model('Listing');
  await Listing.findByIdAndUpdate(this.listing, { status: 'pending' });
  
  return this.save();
};

// METHOD: Reject offer
offerSchema.methods.reject = async function(message) {
  this.status = 'rejected';
  this.respondedAt = new Date();
  this.sellerResponse = message;
  return this.save();
};

// METHOD: Counter offer
offerSchema.methods.counter = async function(price, message) {
  this.status = 'countered';
  this.respondedAt = new Date();
  this.counterOffer = {
    price: price,
    message: message,
    createdAt: new Date()
  };
  return this.save();
};

// STATIC: Get pending offers for a seller
offerSchema.statics.getPendingOffersForSeller = function(sellerId) {
  return this.find({ 
    seller: sellerId, 
    status: 'pending',
    expiresAt: { $gt: new Date() } // Not expired
  })
  .populate('buyer', 'name email profileImage')
  .populate('listing', 'title brand model price images')
  .sort('-createdAt');
};

// STATIC: Get offers made by a buyer
offerSchema.statics.getOffersByBuyer = function(buyerId) {
  return this.find({ buyer: buyerId })
    .populate('seller', 'name email profileImage businessName')
    .populate('listing', 'title brand model price images status')
    .sort('-createdAt');
};

module.exports = mongoose.model('Offer', offerSchema);
