# ReCelluxe 📱

A peer-to-peer mobile phone resale marketplace built with the MERN stack and Supabase. ReCelluxe allows users to buy and sell second-hand phones with a secure, streamlined experience.

![ReCelluxe](https://img.shields.io/badge/Status-Active-brightgreen)
![React](https://img.shields.io/badge/React-19-blue)
![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-brightgreen)

---

## ✨ Features

- 🔐 **Authentication** — JWT-based login, Google OAuth via Supabase
- 🛒 **Marketplace** — Browse, search and filter phone listings
- 📋 **Listing Management** — Multi-step listing wizard with image upload
- 💬 **Offer System** — Make, accept and auto-reject offers between buyers and sellers
- 💳 **Stripe Payments** — Secure checkout with Stripe integration
- 👤 **Role-Based Access** — Separate flows for buyers, sellers and admins
- 🛡️ **Admin Dashboard** — Manage users, listings and orders
- 📦 **Order Tracking** — Track order status from purchase to delivery

---

## 🛠 Tech Stack

### Frontend
- React 19
- React Router v7
- Tailwind CSS
- Supabase JS (auth & storage)
- Stripe.js

### Backend
- Node.js & Express
- MongoDB with Mongoose
- JWT Authentication
- Stripe API
- Google OAuth

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB Atlas account
- Supabase account
- Stripe account

### Installation

1. **Clone the repo**
```bash
git clone https://github.com/anrulazrudinwee-stack/recelluxe.git
cd recelluxe
```

2. **Set up the server**
```bash
cd server
npm install
```

Create a `.env` file in the `server` folder:
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
CLIENT_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your_google_client_id
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key

3. **Set up the client**
```bash
cd ../client
npm install
```

Create a `.env` file in the `client` folder:
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key

4. **Run the app**

In one terminal (server):
```bash
cd server
npm start
```

In another terminal (client):
```bash
cd client
npm start
```

5. Open **http://localhost:3000** in your browser

---

## 📁 Project Structure
recelluxe/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # Auth context
│   │   └── supabaseClient.js
├── server/                 # Express backend
│   ├── models/             # Mongoose models
│   ├── routes/             # API routes
│   ├── middleware/         # Auth middleware
│   └── server.js
└── README.md

---

## 👨‍💻 Author

**Wee Anrul Azrudin** — [github.com/anrulazrudinwee-stack](https://github.com/anrulazrudinwee-stack)

---

## 📄 License

This project is for educational purposes.
