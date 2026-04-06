# 📡 API Reference - Quick Guide

## Base URL
```
http://localhost:5000/api
```

---

## 🔐 Authentication Endpoints

### 1. Sign Up
```http
POST /auth/signup
```

**Request Body:**
```json
{
  "name": "string",
  "email": "string",
  "password": "string (min 6 chars)",
  "role": "personal" | "vendor",
  "phone": "string (optional)",
  "businessName": "string (required for vendors)"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "token": "JWT_TOKEN",
    "user": { ...userObject }
  }
}
```

---

### 2. Login
```http
POST /auth/login
```

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

---

### 3. Get Current User
```http
GET /auth/me
Authorization: Bearer {token}
```

---

### 4. Update Profile
```http
PUT /auth/profile
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": "string",
  "phone": "string",
  "address": { ...addressObject }
}
```

---

### 5. Change Password
```http
PUT /auth/change-password
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "currentPassword": "string",
  "newPassword": "string"
}
```

---

## 📱 Listings Endpoints

### 1. Get All Listings
```http
GET /listings
```

**Query Parameters:**
```
?brand=Apple
&minPrice=500
&maxPrice=1000
&condition=Good
&storage=256GB
&search=iPhone
&sort=-createdAt
&page=1
&limit=12
```

**Response:**
```json
{
  "success": true,
  "data": [ ...listings ],
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 50,
    "pages": 5
  }
}
```

---

### 2. Get Single Listing
```http
GET /listings/:id
```

---

### 3. Create Listing
```http
POST /listings
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "brand": "Apple" | "Samsung" | etc,
  "model": "string",
  "storage": "64GB" | "128GB" | "256GB" | "512GB" | "1TB",
  "color": "string",
  "condition": "Flawless" | "Good" | "Fair" | "Poor",
  "batteryHealth": 0-100,
  "price": number,
  "originalPrice": number (optional),
  "images": ["url1", "url2"],
  "title": "string (max 100 chars)",
  "description": "string (max 1000 chars)",
  "warranty": {
    "hasWarranty": boolean,
    "duration": "7 days" | "30 days" | "90 days" | "1 year"
  },
  "accessories": {
    "hasBox": boolean,
    "hasCharger": boolean,
    "hasEarphones": boolean
  }
}
```

---

### 4. Update Listing
```http
PUT /listings/:id
Authorization: Bearer {token}
```

**Note:** Only owner can update

---

### 5. Delete Listing
```http
DELETE /listings/:id
Authorization: Bearer {token}
```

**Note:** Soft delete - marks as 'removed'

---

### 6. Get My Listings
```http
GET /listings/my/listings
Authorization: Bearer {token}
```

**Query Parameters:**
```
?status=active | pending | sold | removed
```

---

## 💰 Offers Endpoints

### 1. Create Offer
```http
POST /offers
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "listingId": "string",
  "offeredPrice": number,
  "message": "string (optional, max 500 chars)"
}
```

---

### 2. Get Received Offers (Seller)
```http
GET /offers/received
Authorization: Bearer {token}
```

---

### 3. Get Made Offers (Buyer)
```http
GET /offers/made
Authorization: Bearer {token}
```

---

### 4. Accept Offer
```http
PUT /offers/:id/accept
Authorization: Bearer {token}
```

**Note:** Only seller can accept

---

### 5. Reject Offer
```http
PUT /offers/:id/reject
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "message": "string (optional)"
}
```

---

### 6. Counter Offer
```http
PUT /offers/:id/counter
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "counterPrice": number,
  "message": "string (optional)"
}
```

---

## 🛒 Orders Endpoints

### 1. Create Order
```http
POST /orders
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "listingId": "string",
  "offerId": "string (optional)",
  "deliveryAddress": {
    "name": "string",
    "phone": "string",
    "street": "string",
    "city": "string",
    "state": "string (optional)",
    "zipCode": "string",
    "country": "string (default: Singapore)"
  },
  "paymentMethod": "cash_on_delivery" | "bank_transfer" | "credit_card",
  "buyerNotes": "string (optional)"
}
```

---

### 2. Get Buyer Orders
```http
GET /orders/buyer
Authorization: Bearer {token}
```

**Query Parameters:**
```
?status=pending_payment | payment_confirmed | processing | shipped | delivered
```

---

### 3. Get Seller Orders
```http
GET /orders/seller
Authorization: Bearer {token}
```

---

### 4. Get Single Order
```http
GET /orders/:id
Authorization: Bearer {token}
```

---

### 5. Confirm Payment
```http
PUT /orders/:id/confirm-payment
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "transactionId": "string (optional)"
}
```

---

### 6. Mark as Shipped (Seller)
```http
PUT /orders/:id/ship
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "courier": "string",
  "trackingNumber": "string"
}
```

---

### 7. Mark as Delivered
```http
PUT /orders/:id/deliver
Authorization: Bearer {token}
```

---

### 8. Cancel Order
```http
PUT /orders/:id/cancel
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "reason": "string"
}
```

---

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Optional success message",
  "data": { ...responseData }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (in development)"
}
```

---

## 🔑 Authentication

**All protected routes require:**

**Header:**
```
Authorization: Bearer YOUR_JWT_TOKEN
```

**Example:**
```javascript
fetch('http://localhost:5000/api/listings', {
  headers: {
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    'Content-Type': 'application/json'
  }
})
```

---

## 🎯 User Roles

### Personal User
- Can create listings (to sell phones)
- Can view vendor listings
- Can make offers on vendor listings
- Can purchase from vendors

### Vendor
- Can create listings (to sell phones)
- Can view personal user listings
- Can make offers on personal user listings
- Can accept/reject/counter offers

### Admin
- Full access to all resources
- Can manage all users
- Can view all transactions

---

## 📝 Status Values

### Listing Status
- `active` - Available for purchase
- `pending` - Offer accepted, awaiting order
- `sold` - Successfully sold
- `removed` - Deleted by seller

### Offer Status
- `pending` - Awaiting seller response
- `accepted` - Seller accepted
- `rejected` - Seller rejected
- `countered` - Seller sent counter-offer
- `expired` - Offer expired (7 days)

### Order Status
- `pending_payment` - Order created, awaiting payment
- `payment_confirmed` - Payment received
- `processing` - Seller preparing item
- `shipped` - Item shipped to buyer
- `delivered` - Item received by buyer
- `cancelled` - Order cancelled
- `refunded` - Payment refunded

---

## 🧪 Testing Workflow

**Complete User Journey:**

1. **Sign up** as personal user → Get token
2. **Sign up** as vendor → Get token
3. **Create listing** (vendor) → Note listing ID
4. **View listings** (personal user)
5. **Make offer** (personal user) → Note offer ID
6. **View received offers** (vendor)
7. **Accept offer** (vendor)
8. **Create order** (personal user)
9. **Confirm payment** (simulate)
10. **Mark as shipped** (vendor)
11. **Mark as delivered** (personal user)

---

## 💡 Tips

1. **Save tokens** - Store in Postman environment variables
2. **Use Collections** - Organize requests by endpoint type
3. **Test error cases** - Try invalid data to see error handling
4. **Check database** - Use MongoDB Compass to view data

---

## 🚨 Common HTTP Status Codes

- `200` - Success
- `201` - Created successfully
- `400` - Bad request (validation error)
- `401` - Unauthorized (not logged in)
- `403` - Forbidden (not allowed)
- `404` - Not found
- `500` - Server error
