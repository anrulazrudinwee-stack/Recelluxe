// ===================================
// MOBILE MARKETPLACE - MAIN SERVER
// ===================================

// 1. IMPORT REQUIRED PACKAGES
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// 2. LOAD ENVIRONMENT VARIABLES
dotenv.config(); // This reads the .env file

// 3. CREATE EXPRESS APP
const app = express();

// 4. MIDDLEWARE (Functions that run before our routes)
app.use(cors()); // Allow frontend to communicate with backend
app.use(express.json()); // Parse JSON data from requests
app.use(express.urlencoded({ extended: true })); // Parse form data
app.use('/uploads', express.static('uploads')); // Serve uploaded images

// 5. DATABASE CONNECTION
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB successfully!');
  })
  .catch((error) => {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1); // Exit if database fails
  });

// 6. IMPORT ROUTES 
const authRoutes = require('./routes/auth');
const listingRoutes = require('./routes/listings');
const offerRoutes = require('./routes/offers');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

// 7. USE ROUTES
app.use('/api/auth', authRoutes);        // Login, Signup, etc.
app.use('/api/listings', listingRoutes); // CRUD for phone listings
app.use('/api/offers', offerRoutes);     // Counter-offers
app.use('/api/orders', orderRoutes);     // Purchase orders
app.use('/api/admin', adminRoutes);

// 8. BASIC ROUTE (Test if server is running)
app.get('/', (req, res) => {
  res.json({ 
    message: 'Mobile Marketplace API is running!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      listings: '/api/listings',
      offers: '/api/offers',
      orders: '/api/orders'
    }
  });
});

// 9. ERROR HANDLING MIDDLEWARE
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false,
    message: 'Something went wrong!',
    error: err.message 
  });
});

// 10. START SERVER
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📍 Visit: http://localhost:${PORT}`);
});

module.exports = app;
