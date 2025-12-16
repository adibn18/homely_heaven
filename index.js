const express = require("express");
const app = express();
const mongoose = require("mongoose");
const dotenv = require("dotenv").config();
const cors = require("cors");
const passport = require("passport");
const session = require("express-session");
const connectDB = require("./config/db")

const authRoutes = require("./routes/auth.js")
const listingRoutes = require("./routes/listing.js")
const bookingRoutes = require("./routes/booking.js")
const userRoutes = require("./routes/user.js")
const paymentRoutes = require("./routes/payment.js")
const otpRoutes = require("./routes/otp.js")
const googleAuthRoutes = require("./routes/googleAuth.js")
const adminRoutes = require("./routes/admin.js")
const imageRoutes = require("./routes/images.js")

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(express.static("public"));

// Session configuration for Passport
app.use(
  session({
    secret: process.env.SESSION_SECRET || process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
  })
);

// Initialize Passport
app.use(passport.initialize());
app.use(passport.session());

/* ROUTES */
app.use("/auth", authRoutes)
app.use("/auth", googleAuthRoutes)
app.use("/otp", otpRoutes)
app.use("/properties", listingRoutes)
app.use("/bookings", bookingRoutes)
app.use("/users", userRoutes)
app.use("/payments", paymentRoutes)
app.use("/admin", adminRoutes)
app.use("/images", imageRoutes)

// Error handling middleware (must be last)
const errorHandler = require("./middleware/errorHandler");
app.use(errorHandler);

/* MONGOOSE SETUP */
const PORT = 3001;
connectDB();
    app.listen(PORT, () => console.log(`Server Port: ${PORT}`));

