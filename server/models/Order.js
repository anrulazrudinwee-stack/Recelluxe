// ===================================
// ORDER MODEL
// ===================================

const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({

  offer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Offer',
    required: true
  },

  listing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Listing',
    required: true
  },

  buyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  seller: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  originalPrice: {
    type: Number,
    required: true
  },
  finalPrice: {
    type: Number,
    required: true
  },

  orderNumber: {
    type: String,
    unique: true
  },

  // pending_meetup → completed | cancelled
  status: {
    type: String,
    enum: ['pending_meetup', 'completed', 'cancelled'],
    default: 'pending_meetup'
  },

  // How the deal was paid
  paymentMethod: {
    type: String,
    enum: ['online', 'in_person', null],
    default: null
  },

  // Stripe session ID for online payments
  stripeSessionId: {
    type: String,
    default: null
  },

  buyerNotes: {
    type: String,
    maxlength: 500
  },

  completedAt: {
    type: Date
  }

}, {
  timestamps: true
});

orderSchema.index({ buyer: 1, status: 1 });
orderSchema.index({ seller: 1, status: 1 });
orderSchema.index({ orderNumber: 1 });

// Auto-generate order number
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const date = new Date();
    const dateStr = date.getFullYear().toString() +
      String(date.getMonth() + 1).padStart(2, '0') +
      String(date.getDate()).padStart(2, '0');
    const random = Math.floor(1000 + Math.random() * 9000);
    this.orderNumber = `ORD-${dateStr}-${random}`;
  }
  next();
});

// Mark complete + listing as sold
orderSchema.methods.complete = async function() {
  this.status = 'completed';
  this.completedAt = new Date();
  const Listing = mongoose.model('Listing');
  await Listing.findByIdAndUpdate(this.listing, { status: 'sold' });
  return this.save();
};

module.exports = mongoose.model('Order', orderSchema);