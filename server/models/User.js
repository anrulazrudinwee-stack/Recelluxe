// ===================================
// USER MODEL
// ===================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Define the structure of a User document in MongoDB
const userSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters']
  },
  
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true, // No duplicate emails
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't return password by default in queries
  },
  
  // User Role
  role: {
    type: String,
    enum: ['personal', 'vendor', 'admin'], // Only these values allowed
    default: 'personal',
    required: true
  },
  
  // Contact Information
  phone: {
    type: String,
    trim: true
  },
  
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  
  // Vendor-specific fields
  businessName: {
    type: String,
    required: function() {
      return this.role === 'vendor'; // Required only for vendors
    }
  },
  
  businessRegistration: String,
  
  // Profile
  profileImage: {
  type: String,
  default: 'https://ui-avatars.com/api/?name=User&background=random' // Default avatar
},
  
  // Account Status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Ratings (for future feature)
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  
  totalRatings: {
    type: Number,
    default: 0
  }
  
}, {
  timestamps: true // Automatically adds createdAt and updatedAt
});

// MIDDLEWARE: Hash password before saving
userSchema.pre('save', async function(next) {
  // Only hash if password is modified
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    // Generate salt and hash password
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// METHOD: Compare entered password with hashed password
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// METHOD: Get public profile (without sensitive data)
userSchema.methods.getPublicProfile = function() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    businessName: this.businessName,
    rating: this.rating,
    profileImage: this.profileImage
  };
};

module.exports = mongoose.model('User', userSchema);
