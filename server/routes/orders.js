// ===================================
// ORDER ROUTES (with Stripe)
// ===================================

const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// =====================
// @route   GET /api/orders/my-orders
// @desc    Get all orders for current user (as buyer or seller)
// @access  Private
// =====================
router.get('/my-orders', protect, async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [{ buyer: req.user._id }, { seller: req.user._id }]
    })
      .populate('listing', 'title brand model images price')
      .populate('buyer', 'name email phone profileImage')
      .populate('seller', 'name email phone profileImage')
      .sort('-createdAt');

    res.json({ success: true, data: orders });

  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({ success: false, message: 'Error fetching orders', error: error.message });
  }
});

// =====================
// @route   POST /api/orders/:id/create-checkout
// @desc    Create a Stripe checkout session for online payment
// @access  Private (buyer only)
// =====================
router.post('/:id/create-checkout', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('listing', 'title brand model images price')
      .populate('seller', 'name');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Only the buyer can pay
    if (order.buyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the buyer can pay for this order' });
    }

    if (order.status !== 'pending_meetup') {
      return res.status(400).json({ success: false, message: 'Order is not in a payable state' });
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: order.listing.title,
              description: `${order.listing.brand} ${order.listing.model} — Sold by ${order.seller.name}`,
              images: order.listing.images?.[0] ? [order.listing.images[0]] : [],
            },
            unit_amount: Math.round(order.finalPrice * 100), // Stripe uses cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      // Redirect URLs after payment
      success_url: `${process.env.CLIENT_URL}/payment-success?orderId=${order._id}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL}/order/${order._id}`,
      metadata: {
        orderId: order._id.toString(),
        buyerId: req.user._id.toString(),
      },
    });

    res.json({
      success: true,
      sessionId: session.id,
      url: session.url, // redirect the buyer to this URL
    });

  } catch (error) {
    console.error('Stripe checkout error:', error);
    res.status(500).json({ success: false, message: 'Error creating payment session', error: error.message });
  }
});

// =====================
// @route   POST /api/orders/:id/confirm-payment
// @desc    Confirm payment was successful and mark order complete
// @access  Private (buyer only)
// =====================
router.post('/:id/confirm-payment', protect, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.buyer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Verify payment with Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') {
      return res.status(400).json({ success: false, message: 'Payment not completed' });
    }

    // Mark order as completed and listing as sold
    order.paymentMethod = 'online';
    order.stripeSessionId = sessionId;
    await order.complete();

    res.json({ success: true, message: 'Payment confirmed! Order completed.', data: order });

  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ success: false, message: 'Error confirming payment', error: error.message });
  }
});

// =====================
// @route   GET /api/orders/:id
// @desc    Get single order by ID
// @access  Private (buyer or seller only)
// =====================
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('listing', 'title brand model images price storage color condition batteryHealth')
      .populate('buyer', 'name email phone profileImage')
      .populate('seller', 'name email phone profileImage businessName');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const isInvolved =
      order.buyer._id.toString() === req.user._id.toString() ||
      order.seller._id.toString() === req.user._id.toString();

    if (!isInvolved) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.json({ success: true, data: order });

  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ success: false, message: 'Error fetching order', error: error.message });
  }
});

// =====================
// @route   PUT /api/orders/:id/complete
// @desc    Mark order as completed (in-person — seller confirms)
// @access  Private (seller only)
// =====================
router.put('/:id/complete', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the seller can complete an order' });
    }

    if (order.status !== 'pending_meetup') {
      return res.status(400).json({ success: false, message: `Order is already ${order.status}` });
    }

    await order.complete();

    res.json({ success: true, message: 'Order marked as completed!', data: order });

  } catch (error) {
    console.error('Complete order error:', error);
    res.status(500).json({ success: false, message: 'Error completing order', error: error.message });
  }
});

// =====================
// @route   PUT /api/orders/:id/cancel
// @desc    Cancel an order
// @access  Private (buyer or seller)
// =====================
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const isInvolved =
      order.buyer.toString() === req.user._id.toString() ||
      order.seller.toString() === req.user._id.toString();

    if (!isInvolved) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (order.status !== 'pending_meetup') {
      return res.status(400).json({ success: false, message: 'Only pending orders can be cancelled' });
    }

    order.status = 'cancelled';
    await order.save();

    const Listing = require('../models/Listing');
    await Listing.findByIdAndUpdate(order.listing, { status: 'active' });

    res.json({ success: true, message: 'Order cancelled', data: order });

  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ success: false, message: 'Error cancelling order', error: error.message });
  }
});

module.exports = router;