# 🚀 GETTING STARTED - Your First Steps

## ⏰ Timeline: 4 Weeks to Completion

### Week 1: Backend (COMPLETE! ✅)
- ✅ Database models created
- ✅ Authentication system ready
- ✅ All API endpoints built
- ✅ Offer system implemented
- ✅ Order management complete

### Week 2: Frontend Setup (Next Steps)
- React app initialization
- Component library setup
- Page routing
- Basic UI components

### Week 3: Integration
- Connect frontend to backend APIs
- State management
- User authentication flow
- Image upload feature

### Week 4: Polish & Deploy
- Testing all features
- Bug fixes
- UI improvements
- Deployment to production

---

## 📋 TODAY: Let's Get Your Backend Running!

### Step 1: Open Terminal

Navigate to your project:
```bash
cd mobile-marketplace/server
```

---

### Step 2: Install Dependencies

```bash
npm install
```

**This will install:**
- `express` - Web server framework
- `mongoose` - MongoDB object modeling
- `bcryptjs` - Password encryption
- `jsonwebtoken` - Authentication tokens
- `cors` - Cross-origin resource sharing
- `dotenv` - Environment variables
- `multer` - File uploads (for later)
- `express-validator` - Input validation

**Time:** ~2-3 minutes
**What you'll see:** Progress bar and package installation logs

---

### Step 3: Setup MongoDB

**CHOOSE ONE:**

#### Option A: MongoDB Atlas (Cloud - Easier!)

1. **Go to:** https://www.mongodb.com/cloud/atlas/register
2. **Sign up** with Google or Email
3. **Create a Project** - Name it "Mobile Marketplace"
4. **Build a Database** - Choose FREE (M0 Sandbox)
5. **Cloud Provider** - Choose any region close to you
6. **Cluster Name** - Keep default or name it
7. **Security:**
   - Set username: `admin`
   - Set password: `yourpassword` (remember this!)
   - Click "Create User"
   - Add IP: Click "Add My Current IP Address"
8. **Connect:**
   - Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
9. **Edit `.env` file:**
   ```
   MONGODB_URI=mongodb+srv://admin:yourpassword@cluster0.xxxxx.mongodb.net/mobile-marketplace?retryWrites=true&w=majority
   ```

#### Option B: Local MongoDB (Advanced)

**Windows:**
```bash
# Download installer from: https://www.mongodb.com/try/download/community
# Run installer
# Check "Install MongoDB as a Service"
# Start MongoDB Compass (GUI tool)
```

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
sudo apt-get update
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

**Keep `.env` default:**
```
MONGODB_URI=mongodb://localhost:27017/mobile-marketplace
```

---

### Step 4: Configure Environment

Open `.env` file and customize:

```env
# Your MongoDB connection (from Step 3)
MONGODB_URI=mongodb+srv://admin:yourpassword@cluster0.xxxxx.mongodb.net/mobile-marketplace

# Change this to any random string!
JWT_SECRET=MySuper$ecretKey2024!ChangeTh1s

# Server port (keep as is)
PORT=5000

# Frontend URL (for later)
CLIENT_URL=http://localhost:3000
```

**Security Tips:**
- Use a strong, random JWT_SECRET
- Never commit `.env` to Git
- Never share your credentials

---

### Step 5: Start the Server

```bash
npm run dev
```

**Expected Output:**
```
[nodemon] 3.0.2
[nodemon] to restart at any time, enter `rs`
[nodemon] watching path(s): *.*
[nodemon] watching extensions: js,mjs,json
[nodemon] starting `node server.js`
✅ Connected to MongoDB successfully!
🚀 Server is running on port 5000
📍 Visit: http://localhost:5000
```

**If you see this:** 🎉 SUCCESS! Your backend is live!

**If you see errors:** See troubleshooting below ⬇️

---

## 🧪 Testing Your API (5 Minutes)

### Option 1: Use Postman (Recommended)

**Download:** https://www.postman.com/downloads/

**Import Collection:**
1. Open Postman
2. Click "Import"
3. I'll create a collection file for you (see postman_collection.json)

### Option 2: Use Browser

**Test Health Check:**
1. Open browser
2. Go to: http://localhost:5000
3. You should see: "Mobile Marketplace API is running!"

---

## 🎯 Your First API Test (Manual)

### Test 1: Create Your Account

**Using Postman:**
```
Method: POST
URL: http://localhost:5000/api/auth/signup

Body (JSON):
{
  "name": "Your Name",
  "email": "you@example.com",
  "password": "test123456",
  "role": "personal",
  "phone": "12345678"
}
```

**Click "Send"**

**Expected Response:**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "token": "eyJhbGc...",  ← Copy this token!
    "user": {
      "id": "...",
      "name": "Your Name",
      "email": "you@example.com",
      "role": "personal"
    }
  }
}
```

**Save your token!** You'll need it for other requests.

---

### Test 2: Create a Vendor Account

```json
{
  "name": "Test Store",
  "email": "store@example.com",
  "password": "store123456",
  "role": "vendor",
  "phone": "87654321",
  "businessName": "Test Electronics"
}
```

**Save this token too!**

---

### Test 3: Create a Phone Listing (Vendor)

```
Method: POST
URL: http://localhost:5000/api/listings

Headers:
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
  "title": "iPhone 13 Pro 256GB - Like New",
  "description": "Excellent condition. No scratches. Battery health at 88%. Comes with original box and charger.",
  "images": ["https://via.placeholder.com/400"]
}
```

---

### Test 4: View Listings (Personal User)

```
Method: GET
URL: http://localhost:5000/api/listings

Headers:
Authorization: Bearer YOUR_PERSONAL_TOKEN
```

**You should see the vendor's listing!**

---

## 🐛 Troubleshooting

### Error: "MongoServerError: bad auth"
**Fix:** Check your MongoDB username/password in `.env`

### Error: "Cannot find module 'express'"
**Fix:** Run `npm install` again

### Error: "Port 5000 is already in use"
**Fix:** 
```bash
# Kill the process using port 5000
# Mac/Linux:
lsof -ti:5000 | xargs kill -9

# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Error: "connect ECONNREFUSED"
**Fix:** Make sure MongoDB is running

### Can't connect to MongoDB Atlas
**Fix:** 
1. Check your IP is whitelisted
2. Check username/password are correct
3. Make sure you replaced `<password>` with actual password

---

## 📚 What You Have Now

### Complete Backend Features:
1. ✅ **User Authentication**
   - Sign up (Personal/Vendor)
   - Login
   - Profile management
   - Password change

2. ✅ **Phone Listings**
   - Create listing
   - View all listings
   - View single listing
   - Update listing
   - Delete listing
   - Filter by brand, price, condition

3. ✅ **Offer System**
   - Make offer
   - View received offers
   - View made offers
   - Accept/Reject/Counter offers
   - Auto-expiry after 7 days

4. ✅ **Order Management**
   - Create order
   - Payment confirmation
   - Order tracking
   - Shipping updates
   - Cancel order

5. ✅ **Role-Based Access**
   - Personal users see vendor listings
   - Vendors see personal listings
   - Admin can see everything

---

## 🎨 Next: Frontend Development

### Week 2 Tasks:

**Day 1-2: Setup**
- Initialize React app
- Install Tailwind CSS
- Setup React Router
- Create project structure

**Day 3-4: Components**
- Navbar
- Footer
- Phone card component
- Filter component
- Form components

**Day 5-7: Pages**
- Home page
- Login/Signup
- Marketplace
- Device details
- Dashboards

---

## 📖 Learning Resources

### Must-Watch (Beginners):

**Node.js & Express:**
- [Express.js Crash Course](https://www.youtube.com/watch?v=L72fhGm1tfE) - 32 mins
- [REST API Tutorial](https://www.youtube.com/watch?v=pKd0Rpw7O48) - 2 hours

**MongoDB:**
- [MongoDB in 100 Seconds](https://www.youtube.com/watch?v=-bt_y4Loofg) - 2 mins
- [MongoDB Full Course](https://www.youtube.com/watch?v=c2M-rlkkT5o) - 1.5 hours

**Authentication:**
- [JWT Explained](https://www.youtube.com/watch?v=7Q17ubqLfaM) - 10 mins
- [JWT Auth Tutorial](https://www.youtube.com/watch?v=mbsmsi7l3r4) - 41 mins

### Documentation:
- Express: https://expressjs.com/
- Mongoose: https://mongoosejs.com/
- JWT: https://jwt.io/

---

## 💾 Save Your Work!

### Setup Git:

```bash
# Initialize repository
git init

# Create .gitignore
echo "node_modules
.env
uploads
*.log" > .gitignore

# First commit
git add .
git commit -m "Initial backend setup - complete"

# Create GitHub repo (optional)
# Then:
git remote add origin YOUR_GITHUB_URL
git push -u origin main
```

---

## ✅ Checklist Before Moving to Frontend

- [ ] Server starts without errors
- [ ] MongoDB connection works
- [ ] Created personal user account
- [ ] Created vendor account
- [ ] Created a phone listing
- [ ] Made an offer
- [ ] Accepted an offer
- [ ] Created an order
- [ ] Tested all endpoints in Postman
- [ ] Saved tokens for testing
- [ ] Read API documentation
- [ ] Understand code structure

---

## 🎯 Success Metrics

**You're ready for frontend when you can:**

1. Explain what each model (User, Listing, Offer, Order) does
2. Create a new user via API
3. Create a phone listing
4. Make and accept an offer
5. Complete an order workflow
6. Understand JWT authentication
7. Read and modify the code confidently

---

## 📞 Got Questions?

**Common Beginner Questions:**

**Q: Do I need to know TypeScript?**
A: No! This project uses JavaScript only.

**Q: Can I use a different database?**
A: MongoDB is best for this project, but technically yes.

**Q: How long will Week 2 take?**
A: About 15-20 hours of focused work.

**Q: Can I deploy this now?**
A: Yes! But wait until frontend is ready for full deployment.

**Q: Should I add features?**
A: Finish the core app first, then add features.

---

## 🎉 Congratulations!

You've successfully built a complete backend API! This is a HUGE achievement. You now have:

- A working server
- Database integration
- User authentication
- Complex business logic
- RESTful API endpoints

**Next up:** Beautiful React frontend! 🎨

---

## 📝 Homework Before Next Week

1. **Test all endpoints** - Make sure everything works
2. **Watch React basics** - Get familiar with React
3. **Design your UI** - Sketch how pages should look
4. **Learn Tailwind** - Quick tutorial on Tailwind CSS

**Resources:**
- [React in 100 Seconds](https://www.youtube.com/watch?v=Tn6-PIqc4UM)
- [Tailwind CSS Crash Course](https://www.youtube.com/watch?v=UBOj6rqRUME)

---

**Ready? Let's build the frontend! 🚀**
