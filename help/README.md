# 📱 Mobile Phone Marketplace - Complete Guide

## 🎯 What You've Built (Backend)

Congratulations! You now have a complete **backend API** for your mobile marketplace. Here's what we created:

### ✅ Features Implemented:
1. **User Authentication** - Signup, Login, Profile management
2. **Phone Listings** - Create, Read, Update, Delete (CRUD)
3. **Counter-Offer System** - Buyers can negotiate prices
4. **Order Management** - Complete purchase workflow
5. **Role-Based Access** - Personal users vs Vendors vs Admin
6. **Smart Filtering** - Personal users see only vendor listings (and vice versa)

---

## 📚 File Structure Explained

```
server/
├── models/              # Database schemas (what data looks like)
│   ├── User.js         # User accounts (personal/vendor/admin)
│   ├── Listing.js      # Phone listings
│   ├── Offer.js        # Counter-offers
│   └── Order.js        # Purchase orders
│
├── routes/              # API endpoints (what you can do)
│   ├── auth.js         # Login, signup, profile
│   ├── listings.js     # Phone CRUD operations
│   ├── offers.js       # Make/accept/reject offers
│   └── orders.js       # Create and manage orders
│
├── middleware/          # Helper functions
│   └── auth.js         # Check if user is logged in
│
├── .env                 # Secret configuration (DON'T SHARE!)
├── server.js            # Main server file
└── package.json         # Dependencies list
```

---

## 🚀 Setup Instructions (Step-by-Step)

### Step 1: Install Dependencies

Open terminal in the `server` folder and run:

```bash
cd /home/claude/mobile-marketplace/server
npm install
```

**What this does:** Downloads all required packages (Express, Mongoose, etc.)

---

### Step 2: Setup MongoDB

**Option A: MongoDB Atlas (Cloud - Recommended)**

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Create free account
3. Create a cluster (FREE tier)
4. Click "Connect" → "Connect your application"
5. Copy the connection string
6. Open `.env` file and replace `MONGODB_URI` with your string

Example:
```
MONGODB_URI=mongodb+srv://youruser:yourpassword@cluster0.abc123.mongodb.net/mobile-marketplace
```

**Option B: Local MongoDB**

If you installed MongoDB locally, keep the default:
```
MONGODB_URI=mongodb://localhost:27017/mobile-marketplace
```

---

### Step 3: Configure Environment Variables

Open `.env` file and set:

```env
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=change-this-to-any-random-string-like-abc123xyz789
PORT=5000
CLIENT_URL=http://localhost:3000
```

**Security Note:** Never share your `.env` file! Add it to `.gitignore`

---

### Step 4: Start the Server

```bash
npm run dev
```

**What you should see:**
```
✅ Connected to MongoDB successfully!
🚀 Server is running on port 5000
📍 Visit: http://localhost:5000
```

If you see this, **SUCCESS!** Your backend is running!

---

## 🧪 Testing Your API

### Using Postman (Recommended)

**Download:** https://www.postman.com/downloads/

### Test 1: Server Health Check

```
Method: GET
URL: http://localhost:5000/
```

**Expected Response:**
```json
{
  "message": "Mobile Marketplace API is running!",
  "version": "1.0.0"
}
```

---

### Test 2: Create a Personal User Account

```
Method: POST
URL: http://localhost:5000/api/auth/signup

Headers:
Content-Type: application/json

Body (JSON):
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "personal",
  "phone": "12345678"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR...",
    "user": {
      "id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "personal"
    }
  }
}
```

**Copy the token!** You'll need it for authenticated requests.

---

### Test 3: Login

```
Method: POST
URL: http://localhost:5000/api/auth/login

Body (JSON):
{
  "email": "john@example.com",
  "password": "password123"
}
```

---

### Test 4: Create a Vendor Account

```
Method: POST
URL: http://localhost:5000/api/auth/signup

Body (JSON):
{
  "name": "Tech Store",
  "email": "vendor@example.com",
  "password": "password123",
  "role": "vendor",
  "phone": "87654321",
  "businessName": "TechStore Pte Ltd"
}
```

---

### Test 5: Create a Phone Listing (Vendor)

```
Method: POST
URL: http://localhost:5000/api/listings

Headers:
Content-Type: application/json
Authorization: Bearer YOUR_VENDOR_TOKEN

Body (JSON):
{
  "brand": "Apple",
  "model": "iPhone 13 Pro",
  "storage": "256GB",
  "color": "Graphite",
  "condition": "Good",
  "batteryHealth": 88,
  "price": 720,
  "title": "iPhone 13 Pro 256GB - Excellent Condition",
  "description": "Well maintained, no scratches. Comes with original box.",
  "images": ["https://via.placeholder.com/400"],
  "warranty": {
    "hasWarranty": true,
    "duration": "30 days"
  },
  "accessories": {
    "hasBox": true,
    "hasCharger": true
  }
}
```

---

### Test 6: Get All Listings

```
Method: GET
URL: http://localhost:5000/api/listings
```

---

### Test 7: Make an Offer (Personal User)

```
Method: POST
URL: http://localhost:5000/api/offers

Headers:
Authorization: Bearer YOUR_PERSONAL_USER_TOKEN

Body (JSON):
{
  "listingId": "LISTING_ID_FROM_STEP_5",
  "offeredPrice": 680,
  "message": "Can you do $680?"
}
```

---

### Test 8: View Received Offers (Vendor)

```
Method: GET
URL: http://localhost:5000/api/offers/received

Headers:
Authorization: Bearer YOUR_VENDOR_TOKEN
```

---

### Test 9: Accept an Offer (Vendor)

```
Method: PUT
URL: http://localhost:5000/api/offers/OFFER_ID/accept

Headers:
Authorization: Bearer YOUR_VENDOR_TOKEN
```

---

### Test 10: Create an Order (Personal User)

```
Method: POST
URL: http://localhost:5000/api/orders

Headers:
Authorization: Bearer YOUR_PERSONAL_USER_TOKEN

Body (JSON):
{
  "listingId": "LISTING_ID",
  "offerId": "OFFER_ID",
  "deliveryAddress": {
    "name": "John Doe",
    "phone": "12345678",
    "street": "123 Main Street",
    "city": "Singapore",
    "zipCode": "123456",
    "country": "Singapore"
  },
  "paymentMethod": "cash_on_delivery"
}
```

---

## 📖 Understanding the Code

### How Authentication Works

1. **User signs up** → Password is hashed (encrypted) and saved
2. **User logs in** → Server checks password and returns JWT token
3. **User makes requests** → Token is sent in headers
4. **Server validates token** → Allows access to protected routes

**Code Example (auth.js middleware):**
```javascript
// This runs before protected routes
const protect = async (req, res, next) => {
  // 1. Extract token from headers
  const token = req.headers.authorization.split(' ')[1];
  
  // 2. Verify token
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  
  // 3. Find user and attach to request
  req.user = await User.findById(decoded.id);
  
  // 4. Allow request to continue
  next();
};
```

---

### How Listings Work

**Personal users see vendor listings:**
```javascript
if (req.user.role === 'personal') {
  query.sellerRole = 'vendor';  // Only show vendor listings
}
```

**Vendors see personal user listings:**
```javascript
if (req.user.role === 'vendor') {
  query.sellerRole = 'personal';  // Only show personal listings
}
```

---

### How Offers Work

1. **Buyer makes offer** → Offer document created
2. **Seller receives notification** → Views in dashboard
3. **Seller has 3 options:**
   - Accept → Create order
   - Reject → Offer closed
   - Counter → Send new price back

---

### How Orders Work

**Order Lifecycle:**
```
pending_payment → payment_confirmed → processing → shipped → delivered
```

**Code Example:**
```javascript
// Confirm payment
await order.confirmPayment(transactionId);
// Order status changes to 'payment_confirmed'
// Listing status changes to 'sold'
```

---

## 🎨 Next Steps: Frontend

Now that backend is complete, you'll build the frontend (React):

### Frontend Pages Needed:
1. **Home** - Hero section, features
2. **Login/Signup** - Authentication forms
3. **Marketplace** - Browse listings with filters
4. **Device Info** - Detailed phone view
5. **Personal Dashboard** - My listings, offers, purchases
6. **Vendor Dashboard** - Inventory, sales, offers
7. **Checkout** - Order confirmation
8. **Contact** - Contact form

### Timeline:
- **Week 2**: React setup, components, pages
- **Week 3**: Connect to backend APIs, state management
- **Week 4**: Testing, polish, deployment

---

## 🐛 Common Errors & Fixes

### Error: "MongoServerError: connection failed"
**Fix:** Check your MongoDB connection string in `.env`

### Error: "JsonWebTokenError: jwt must be provided"
**Fix:** Add `Authorization: Bearer TOKEN` header to requests

### Error: "ValidationError: email is required"
**Fix:** Make sure you're sending all required fields

### Error: "Cannot POST /api/listings"
**Fix:** Check if server is running and URL is correct

---

## 📝 Git Setup (Save Your Work!)

```bash
# Initialize git
git init

# Create .gitignore
echo "node_modules
.env
uploads" > .gitignore

# Commit your work
git add .
git commit -m "Initial backend setup"
```

---

## 🔐 Security Checklist

✅ Passwords are hashed (bcrypt)
✅ JWT tokens expire after 30 days
✅ Protected routes require authentication
✅ Role-based authorization
✅ Input validation (express-validator)
✅ `.env` file for secrets

---

## 🎓 Learning Resources

**Node.js & Express:**
- https://expressjs.com/en/guide/routing.html
- https://www.youtube.com/watch?v=Oe421EPjeBE

**MongoDB & Mongoose:**
- https://mongoosejs.com/docs/guide.html
- https://www.youtube.com/watch?v=DZBGEVgL2eE

**JWT Authentication:**
- https://jwt.io/introduction
- https://www.youtube.com/watch?v=mbsmsi7l3r4

---

## 📞 Need Help?

**Common Questions:**

**Q: How do I add more fields to User model?**
A: Edit `models/User.js` and add new fields to the schema

**Q: How do I add image upload?**
A: We'll implement this with Multer in Week 2

**Q: Can I change the token expiry?**
A: Yes, edit `expiresIn` in `routes/auth.js`

---

## ✨ What's Next?

You're ready for the frontend! In the next phase, we'll build:
- Beautiful React UI with Tailwind CSS
- Connect all these APIs
- Add image uploads
- Deploy to production

**Congratulations on completing the backend! 🎉**
