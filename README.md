# 🏨 Homely Heaven - Hotel Booking Platform

A full-stack, scalable booking platform supporting property listings with role-based admin and user dashboards. Built with Express.js backend and React frontend, featuring multi-layered authentication, Razorpay payment integration, and MongoDB GridFS for image storage.

---

## 📋 Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [System Flows](#system-flows)
- [Important Checkpoints](#important-checkpoints)
- [API Documentation](#api-documentation)
- [Database Schema](#database-schema)
- [Security Implementation](#security-implementation)
- [Implementation Details](#implementation-details)
- [Deployment](#deployment)

---

## 🎯 Project Overview

Homely Heaven is a comprehensive hotel/property booking platform that allows users to:
- Browse and search properties by category, location, or keywords
- Create property listings (hosts)
- Book properties with date selection
- Complete payments via Razorpay
- Manage bookings, properties, and wishlists
- Admin dashboard for platform management

### Key Highlights
- **Multi-layered Authentication**: JWT, Twilio OTP, and Google OAuth 2.0
- **Role-Based Access Control**: Separate admin and user dashboards
- **Secure Payment Processing**: Razorpay integration with signature verification
- **Scalable Image Storage**: MongoDB GridFS for cloud-friendly image management
- **RESTful API**: Well-structured Express.js backend
- **Modern UI**: Responsive React frontend with Material-UI

---

## 🏗️ Architecture

### System Architecture

```
┌─────────────────┐
│   React Client  │ (Port 3000)
│   (Frontend)    │
└────────┬────────┘
         │ HTTP/REST API
         │
┌────────▼────────┐
│  Express Server│ (Port 3001)
│   (Backend)    │
└────────┬────────┘
         │
    ┌────┴────┬──────────┬──────────┐
    │         │          │          │
┌───▼───┐ ┌──▼───┐  ┌───▼───┐  ┌───▼───┐
│MongoDB│ │Razorpay│ │ Twilio│ │ Google│
│       │ │Gateway │ │  OTP  │ │ OAuth │
└───────┘ └───────┘  └───────┘  └───────┘
```

### Technology Layers

1. **Frontend Layer**: React with Redux for state management
2. **API Layer**: Express.js RESTful API
3. **Authentication Layer**: JWT, OTP, OAuth 2.0
4. **Data Layer**: MongoDB with Mongoose ODM
5. **Storage Layer**: MongoDB GridFS for images
6. **Payment Layer**: Razorpay payment gateway
7. **Communication Layer**: Twilio for SMS OTP

---

## ✨ Features

### User Features
- ✅ User registration and login (Email/Password)
- ✅ Phone number verification via OTP
- ✅ Google OAuth 2.0 login
- ✅ Browse properties by category
- ✅ Search properties
- ✅ View property details
- ✅ Create property listings
- ✅ Book properties
- ✅ Payment via Razorpay
- ✅ Manage trips (bookings)
- ✅ Manage properties (host)
- ✅ View reservations (host)
- ✅ Wishlist management
- ✅ User dashboard

### Admin Features
- ✅ Admin dashboard with analytics
- ✅ User management (view, update role, delete)
- ✅ Property management (view, delete)
- ✅ Booking management
- ✅ Payment analytics
- ✅ Revenue tracking

### Security Features
- ✅ JWT-based authentication
- ✅ Role-based access control (RBAC)
- ✅ Input validation on all routes
- ✅ Ownership verification
- ✅ Payment signature verification
- ✅ Secure password hashing (bcrypt)
- ✅ OTP expiration and verification

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: 
  - JWT (jsonwebtoken)
  - Passport.js (Google OAuth)
  - Twilio (OTP)
- **Payment**: Razorpay SDK
- **File Storage**: MongoDB GridFS
- **File Upload**: Multer with GridFS Storage
- **Session**: express-session

### Frontend
- **Framework**: React 18
- **State Management**: Redux Toolkit with Redux Persist
- **Routing**: React Router v6
- **UI Library**: Material-UI (MUI)
- **Styling**: SCSS
- **HTTP Client**: Fetch API

### Development Tools
- **Package Manager**: npm
- **Process Manager**: nodemon
- **Concurrent Execution**: concurrently

---

## 📁 Project Structure

```
HOMELY HEAVEN/
├── client/                      # React Frontend
│   ├── public/                  # Static assets
│   └── src/
│       ├── components/          # Reusable components
│       │   ├── Navbar.jsx
│       │   ├── Footer.jsx
│       │   ├── ListingCard.jsx
│       │   └── ...
│       ├── pages/              # Page components
│       │   ├── HomePage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── RegisterPage.jsx
│       │   ├── AdminDashboard.jsx
│       │   ├── UserDashboard.jsx
│       │   └── ...
│       ├── redux/              # Redux store
│       │   ├── store.js
│       │   └── state.js
│       └── styles/             # SCSS styles
│
├── config/                     # Configuration files
│   ├── db.js                   # MongoDB connection
│   └── gridfs.js               # GridFS initialization
│
├── middleware/                 # Express middleware
│   ├── auth.js                 # Authentication middleware
│   └── errorHandler.js         # Error handling
│
├── models/                     # Mongoose models
│   ├── User.js
│   ├── Listing.js
│   ├── Booking.js
│   ├── payment.js
│   └── OTP.js
│
├── routes/                     # API routes
│   ├── auth.js                 # Authentication routes
│   ├── googleAuth.js           # Google OAuth routes
│   ├── otp.js                  # OTP routes
│   ├── listing.js              # Property routes
│   ├── booking.js              # Booking routes
│   ├── payment.js               # Payment routes
│   ├── user.js                 # User routes
│   ├── admin.js                # Admin routes
│   └── images.js               # Image serving
│
├── utils/                      # Utility functions
│   └── upload.js               # Multer GridFS config
│
├── public/                     # Public files (legacy)
│   └── uploads/                # Legacy image storage
│
├── index.js                    # Server entry point
└── package.json
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Step 1: Clone Repository
```bash
git clone <repository-url>
cd "HOMELY HEAVEN"
```

### Step 2: Install Backend Dependencies
```bash
npm install
```

### Step 3: Install Frontend Dependencies
```bash
cd client
npm install
cd ..
```

### Step 4: Environment Configuration

Create a `.env` file in the root directory:

```env
# MongoDB Connection
MONGO_URL=mongodb://localhost:27017/homelyheaven
# Or for MongoDB Atlas:
# MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/homelyheaven

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here

# Session Secret
SESSION_SECRET=your_session_secret_here

# Client URL
CLIENT_URL=http://localhost:3000

# Razorpay Configuration
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### Step 5: Run the Application

**Development Mode** (runs both server and client):
```bash
npm run dev
```

**Or run separately:**

Backend:
```bash
npm start
```

Frontend (in another terminal):
```bash
npm run client
```

### Step 6: Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

---

## 🔄 System Flows

### 1. User Registration Flow

```
User → Register Page
  ↓
Fill Form (Name, Email, Password, Profile Image)
  ↓
Submit → POST /auth/register
  ↓
[Backend]
  ├─ Validate Input
  ├─ Check Email Uniqueness
  ├─ Hash Password (bcrypt)
  ├─ Upload Image to GridFS
  ├─ Create User in MongoDB
  └─ Return Success
  ↓
Redirect to Login Page
```

**Checkpoints:**
- ✅ Email format validation
- ✅ Password strength (min 6 characters)
- ✅ Email uniqueness check
- ✅ Image upload validation
- ✅ GridFS storage

### 2. Authentication Flows

#### 2.1 Email/Password Login

```
User → Login Page
  ↓
Enter Email & Password
  ↓
Submit → POST /auth/login
  ↓
[Backend]
  ├─ Find User by Email
  ├─ Check Password (bcrypt.compare)
  ├─ Verify OAuth-only users
  ├─ Generate JWT Token
  └─ Return Token + User Data
  ↓
Store in Redux
  ↓
Redirect to Dashboard (Admin/User)
```

**Checkpoints:**
- ✅ User existence verification
- ✅ Password verification
- ✅ OAuth user check (prevent password login for OAuth users)
- ✅ JWT token generation
- ✅ Role-based redirect

#### 2.2 OTP Login Flow

```
User → Login Page → Select OTP Login
  ↓
Enter Phone Number
  ↓
Click "Send OTP" → POST /otp/send-otp
  ↓
[Backend]
  ├─ Validate Phone Number
  ├─ Generate 6-digit OTP
  ├─ Store OTP in OTP Collection (with expiry)
  ├─ Send OTP via Twilio SMS
  └─ Return Success
  ↓
User Receives SMS
  ↓
Enter OTP → POST /otp/verify-otp
  ↓
[Backend]
  ├─ Find OTP Record
  ├─ Check Expiry (10 minutes)
  ├─ Verify OTP Match
  ├─ Mark OTP as Verified
  ├─ Update User Phone Verification
  ├─ Generate JWT Token
  └─ Return Token + User Data
  ↓
Store in Redux → Redirect to Dashboard
```

**Checkpoints:**
- ✅ Phone number format validation
- ✅ OTP generation (6 digits)
- ✅ OTP expiration (10 minutes)
- ✅ OTP verification
- ✅ Auto-delete expired OTPs (TTL index)

#### 2.3 Google OAuth Flow

```
User → Login Page → Click "Sign in with Google"
  ↓
Redirect to → GET /auth/google
  ↓
[Backport Passport Strategy]
  ├─ Redirect to Google OAuth
  └─ User Authenticates with Google
  ↓
Google Callback → GET /auth/google/callback
  ↓
[Backend]
  ├─ Receive Google Profile
  ├─ Check if User Exists (by googleId or email)
  ├─ Create/Link User Account
  ├─ Generate JWT Token
  └─ Redirect to Frontend with Token
  ↓
Frontend OAuthCallback Page
  ├─ Extract Token from URL
  ├─ Fetch User Data
  ├─ Store in Redux
  └─ Redirect to Dashboard
```

**Checkpoints:**
- ✅ Google OAuth configuration
- ✅ User lookup (googleId or email)
- ✅ Account linking for existing users
- ✅ New user creation
- ✅ JWT token generation
- ✅ Secure redirect with token

### 3. Property Listing Flow

```
User (Host) → Create Listing Page
  ↓
Fill Form (Location, Details, Photos, Price)
  ↓
Submit → POST /properties/create
  ↓
[Backend - verifyToken Middleware]
  ├─ Verify JWT Token
  ├─ Extract User from Token
  └─ Continue to Handler
  ↓
[Handler]
  ├─ Validate All Fields
  ├─ Validate Numeric Fields
  ├─ Upload Images to GridFS
  ├─ Store GridFS IDs in Listing
  ├─ Set Creator = Authenticated User ID
  ├─ Create Listing in MongoDB
  └─ Return Listing Data
  ↓
Redirect to Home Page
```

**Checkpoints:**
- ✅ Authentication verification
- ✅ Input validation (all fields)
- ✅ Numeric field validation
- ✅ Image upload (GridFS)
- ✅ Creator assignment (from JWT, not body)
- ✅ Listing creation

### 4. Booking Flow

```
User → Property Details Page
  ↓
Select Dates (Start & End)
  ↓
Click "Reserve" → POST /bookings/create
  ↓
[Backend - verifyToken Middleware]
  ├─ Verify JWT Token
  └─ Extract User
  ↓
[Handler]
  ├─ Validate Required Fields
  ├─ Verify customerId = Authenticated User
  ├─ Validate Dates (end > start, not in past)
  ├─ Check for Overlapping Bookings
  ├─ Calculate Total Price
  ├─ Create Booking (status: pending)
  └─ Return Booking Data
  ↓
Redirect to Payment Page
```

**Checkpoints:**
- ✅ Authentication verification
- ✅ Ownership verification (customerId = user)
- ✅ Date validation
- ✅ Overlap detection
- ✅ Booking creation

### 5. Payment Flow

```
User → Payment Page (with Booking ID)
  ↓
Click "Pay with Razorpay" → POST /payments/create-order
  ↓
[Backend]
  ├─ Verify Booking Exists
  ├─ Verify Booking Ownership
  ├─ Verify Booking Not Already Paid
  ├─ Verify Amount Matches
  ├─ Create Razorpay Order
  └─ Return Order ID
  ↓
Frontend → Initialize Razorpay Checkout
  ↓
User Completes Payment on Razorpay
  ↓
Razorpay Callback → POST /payments/verify-payment
  ↓
[Backend]
  ├─ Verify Payment Signature
  ├─ Verify Booking Ownership
  ├─ Verify Amount Match
  ├─ Check Duplicate Payment
  ├─ Create Payment Record
  ├─ Update Booking (status: completed)
  └─ Return Success
  ↓
Redirect to Dashboard
```

**Checkpoints:**
- ✅ Booking verification
- ✅ Ownership verification
- ✅ Amount matching
- ✅ Signature verification (HMAC SHA256)
- ✅ Duplicate payment prevention
- ✅ Payment record creation
- ✅ Booking status update

### 6. Admin Dashboard Flow

```
Admin User → Admin Dashboard
  ↓
Load Dashboard → GET /admin/stats
  ↓
[Backend - verifyToken + isAdmin Middleware]
  ├─ Verify JWT Token
  ├─ Check Role = "admin"
  └─ Continue to Handler
  ↓
[Handler]
  ├─ Count Total Users
  ├─ Count Total Listings
  ├─ Count Total Bookings
  ├─ Calculate Total Revenue
  ├─ Get Recent Bookings
  ├─ Get Revenue by Month
  └─ Return Statistics
  ↓
Display in Dashboard
```

**Checkpoints:**
- ✅ Authentication verification
- ✅ Admin role verification
- ✅ Statistics aggregation
- ✅ Data population

---

## 🎯 Important Checkpoints

### Authentication Checkpoints

1. **JWT Token Verification** (`middleware/auth.js`)
   - Token extraction from headers
   - Token validation
   - User lookup
   - Token expiry check

2. **Role Verification**
   - Admin routes: `isAdmin` middleware
   - User routes: Ownership verification
   - Booking routes: Customer/Host/Admin check

3. **OTP Security**
   - 6-digit random generation
   - 10-minute expiration
   - Auto-deletion (TTL index)
   - One-time use (marked as verified)

### Data Validation Checkpoints

1. **Input Validation**
   - Required fields check
   - Email format validation
   - Phone number format validation
   - Password strength (min 6 chars)
   - Numeric field validation
   - Date validation

2. **Business Logic Validation**
   - Email uniqueness
   - Phone number uniqueness
   - Date range validation (end > start)
   - Overlapping bookings check
   - Amount matching (payment)

### Security Checkpoints

1. **Ownership Verification**
   - User can only access own data
   - Booking ownership (customer/host)
   - Listing ownership (creator)
   - Payment ownership

2. **Payment Security**
   - Razorpay signature verification
   - Amount matching
   - Duplicate payment prevention
   - Booking status check

3. **File Upload Security**
   - File type validation (images only)
   - File size limit (10MB)
   - GridFS storage

### Database Checkpoints

1. **MongoDB Connection**
   - Connection establishment
   - GridFS initialization
   - Error handling

2. **Data Integrity**
   - Required fields
   - Unique constraints (email)
   - References (ObjectId validation)
   - Enum values

---

## 📚 API Documentation

### Authentication Endpoints

#### Register User
```
POST /auth/register
Content-Type: multipart/form-data

Body:
- firstName: string (required)
- lastName: string (required)
- email: string (required, unique)
- password: string (required, min 6 chars)
- profileImage: file (required, image)

Response: 201
{
  "message": "User registered successfully!",
  "user": { ... }
}
```

#### Login
```
POST /auth/login
Content-Type: application/json

Body:
{
  "email": "user@example.com",
  "password": "password123"
}

Response: 200
{
  "token": "jwt_token_here",
  "user": { ... }
}
```

#### Google OAuth
```
GET /auth/google
→ Redirects to Google OAuth

GET /auth/google/callback
→ Redirects to frontend with token
```

### OTP Endpoints

#### Send OTP
```
POST /otp/send-otp
Content-Type: application/json

Body:
{
  "phoneNumber": "+1234567890",
  "purpose": "login" | "register"
}

Response: 200
{
  "message": "OTP sent successfully",
  "phoneNumber": "+1234567890"
}
```

#### Verify OTP
```
POST /otp/verify-otp
Content-Type: application/json

Body:
{
  "phoneNumber": "+1234567890",
  "otp": "123456"
}

Response: 200
{
  "message": "OTP verified successfully",
  "token": "jwt_token_here",
  "user": { ... }
}
```

### Property Endpoints

#### Get All Properties
```
GET /properties?category=beach

Response: 200
[ { listing objects } ]
```

#### Get Property Details
```
GET /properties/:listingId

Response: 200
{ listing object with creator }
```

#### Create Property
```
POST /properties/create
Authorization: Bearer <token>
Content-Type: multipart/form-data

Body:
- creator: auto (from token)
- category: string
- type: string
- streetAddress: string
- city: string
- province: string
- country: string
- guestCount: number
- bedroomCount: number
- bedCount: number
- bathroomCount: number
- amenities: array
- title: string
- description: string
- highlight: string
- highlightDesc: string
- price: number
- listingPhotos: files[]

Response: 201
{ listing object }
```

### Booking Endpoints

#### Create Booking
```
POST /bookings/create
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "customerId": "user_id",
  "hostId": "host_id",
  "listingId": "listing_id",
  "startDate": "2024-01-01",
  "endDate": "2024-01-05",
  "totalPrice": 5000
}

Response: 201
{ booking object }
```

#### Get Booking
```
GET /bookings/:bookingId
Authorization: Bearer <token>

Response: 200
{ booking object }
```

### Payment Endpoints

#### Create Order
```
POST /payments/create-order
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "amount": 5000,
  "bookingId": "booking_id"
}

Response: 200
{
  "orderId": "razorpay_order_id",
  "amount": 500000,
  "currency": "INR"
}
```

#### Verify Payment
```
POST /payments/verify-payment
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "razorpay_order_id": "order_xxx",
  "razorpay_payment_id": "pay_xxx",
  "razorpay_signature": "signature_xxx",
  "bookingId": "booking_id",
  "amount": 5000
}

Response: 200
{
  "message": "Payment verified and saved successfully",
  "payment": { ... },
  "booking": { ... }
}
```

### User Endpoints

#### Get User Trips
```
GET /users/:userId/trips
Authorization: Bearer <token>

Response: 200
[ { booking objects } ]
```

#### Get User Properties
```
GET /users/:userId/properties
Authorization: Bearer <token>

Response: 200
[ { listing objects } ]
```

#### Get User Reservations
```
GET /users/:userId/reservations
Authorization: Bearer <token>

Response: 200
[ { booking objects } ]
```

#### Toggle Wishlist
```
PATCH /users/:userId/:listingId
Authorization: Bearer <token>

Response: 200
{
  "message": "Listing added/removed from wishlist",
  "wishList": [ ... ]
}
```

### Admin Endpoints

All admin endpoints require:
- Authorization: Bearer <token>
- User role: "admin"

#### Get Statistics
```
GET /admin/stats

Response: 200
{
  "totalUsers": 100,
  "totalListings": 50,
  "totalBookings": 200,
  "totalRevenue": 1000000,
  "recentBookings": [ ... ],
  "revenueByMonth": [ ... ]
}
```

#### Get All Users
```
GET /admin/users

Response: 200
[ { user objects } ]
```

#### Update User Role
```
PATCH /admin/users/:userId/role
Content-Type: application/json

Body:
{
  "role": "admin" | "user"
}

Response: 200
{
  "message": "User role updated successfully",
  "user": { ... }
}
```

#### Delete User
```
DELETE /admin/users/:userId

Response: 200
{
  "message": "User deleted successfully"
}
```

### Image Endpoints

#### Get Image
```
GET /images/:imageId

Response: 200
[Image file stream]
```

---

## 🗄️ Database Schema

### User Model
```javascript
{
  firstName: String (required)
  lastName: String (required)
  email: String (required, unique)
  password: String (required if !googleId)
  profileImagePath: String (legacy)
  profileImageId: ObjectId (GridFS)
  role: String (enum: ["user", "admin"], default: "user")
  phoneNumber: String
  isPhoneVerified: Boolean (default: false)
  googleId: String (for OAuth)
  tripList: Array
  wishList: Array
  propertyList: Array
  reservationList: Array
  timestamps: true
}
```

### Listing Model
```javascript
{
  creator: ObjectId (ref: User, required)
  category: String (required)
  type: String (required)
  streetAddress: String (required)
  aptSuite: String (required)
  city: String (required)
  province: String (required)
  country: String (required)
  guestCount: Number (required)
  bedroomCount: Number (required)
  bedCount: Number (required)
  bathroomCount: Number (required)
  amenities: Array
  listingPhotoPaths: [String] (legacy)
  listingPhotoIds: [ObjectId] (GridFS)
  title: String (required)
  description: String (required)
  highlight: String (required)
  highlightDesc: String (required)
  price: Number (required)
  timestamps: true
}
```

### Booking Model
```javascript
{
  customerId: ObjectId (ref: User, required)
  hostId: ObjectId (ref: User, required)
  listingId: ObjectId (ref: Listing, required)
  startDate: String (required)
  endDate: String (required)
  totalPrice: Number (required)
  paymentStatus: String (enum: ["pending", "completed", "failed"], default: "pending")
  paymentId: ObjectId (ref: Payment)
  timestamps: true
}
```

### Payment Model
```javascript
{
  bookingId: ObjectId (ref: Booking, required)
  userId: ObjectId (ref: User, required)
  amount: Number (required)
  razorpay_order_id: String (required)
  razorpay_payment_id: String (required)
  razorpay_signature: String (required)
  status: String (enum: ["pending", "completed", "failed"], default: "pending")
  date: Date (default: Date.now)
  timestamps: true
}
```

### OTP Model
```javascript
{
  phoneNumber: String (required, indexed)
  otp: String (required)
  otpExpiry: Date (required, TTL index)
  purpose: String (enum: ["login", "register", "verify"], default: "verify")
  verified: Boolean (default: false)
  timestamps: true
}
```

---

## 🔒 Security Implementation

### Authentication Security

1. **JWT Tokens**
   - Secret key stored in environment variables
   - Token includes user ID
   - Token verification on protected routes

2. **Password Security**
   - Bcrypt hashing (salt rounds: 10)
   - Password not returned in responses
   - Minimum 6 characters required

3. **OTP Security**
   - 6-digit random generation
   - 10-minute expiration
   - One-time use (marked as verified)
   - Auto-deletion via TTL index

4. **OAuth Security**
   - Passport.js strategy
   - Secure callback handling
   - Account linking for existing users

### Authorization Security

1. **Role-Based Access Control (RBAC)**
   - Admin middleware for admin routes
   - User role verification
   - Role enum validation

2. **Ownership Verification**
   - Users can only access own data
   - Booking ownership checks
   - Listing ownership checks
   - Payment ownership checks

### Input Security

1. **Validation**
   - Required field checks
   - Format validation (email, phone)
   - Type validation (numbers, strings)
   - Enum validation

2. **File Upload Security**
   - File type validation (images only)
   - File size limit (10MB)
   - GridFS storage (prevents path traversal)

### Payment Security

1. **Signature Verification**
   - HMAC SHA256 signature verification
   - Prevents payment tampering

2. **Amount Verification**
   - Amount matching with booking total
   - Prevents amount manipulation

3. **Duplicate Prevention**
   - Payment ID uniqueness check
   - Prevents double payment

---

## 💻 Implementation Details

### How Authentication Works

1. **JWT Flow**
   - User logs in → Server generates JWT with user ID
   - Client stores JWT in Redux (persisted)
   - Client sends JWT in Authorization header
   - Server verifies JWT and extracts user ID
   - Server looks up user and attaches to request

2. **Middleware Chain**
   ```
   Request → verifyToken → Extract User → isAdmin (if needed) → Route Handler
   ```

### How Image Storage Works

1. **GridFS Setup**
   - MongoDB GridFS initialized on connection
   - Bucket name: "uploads"
   - Files stored in chunks

2. **Upload Process**
   - Multer receives file
   - GridFS Storage saves to MongoDB
   - Returns file ID (ObjectId)
   - File ID stored in model

3. **Serving Images**
   - Route: `/images/:imageId`
   - GridFSBucket opens download stream
   - Streams file to client
   - Proper content-type headers

### How Payment Works

1. **Order Creation**
   - Client requests order creation
   - Server creates Razorpay order
   - Returns order ID to client

2. **Payment Processing**
   - Client initializes Razorpay checkout
   - User pays on Razorpay
   - Razorpay redirects with payment details

3. **Payment Verification**
   - Server receives payment details
   - Verifies signature (HMAC SHA256)
   - Verifies amount and booking
   - Creates payment record
   - Updates booking status

### How Booking Overlap Detection Works

1. **Date Parsing**
   - Parse start and end dates
   - Convert to Date objects

2. **Overlap Check**
   - For each existing booking:
     - Check if new start is between existing dates
     - Check if new end is between existing dates
     - Check if new range completely contains existing
   - If any overlap found → Reject booking

### How OTP System Works

1. **OTP Generation**
   - Generate 6-digit random number
   - Set expiry (10 minutes)
   - Store in OTP collection
   - Send via Twilio SMS

2. **OTP Verification**
   - Find OTP record by phone and code
   - Check expiry
   - Verify code matches
   - Mark as verified
   - Update user phone verification

3. **Auto-Cleanup**
   - TTL index on `otpExpiry` field
   - MongoDB automatically deletes expired OTPs

---

## 📄 License

ISC

---

## 👨‍💻 Author

Developed as a full-stack booking platform demonstrating:
- RESTful API design
- Multi-layered authentication
- Payment gateway integration
- Role-based access control
- Scalable image storage
- Modern React UI

---

**Built with ❤️ using Express.js and React**
