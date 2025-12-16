const router = require("express").Router();
const twilio = require("twilio");
const User = require("../models/User");
const OTP = require("../models/OTP");
const jwt = require("jsonwebtoken");

// Initialize Twilio client
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Generate and send OTP
router.post("/send-otp", async (req, res) => {
  try {
    const { phoneNumber, purpose = "login" } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({ message: "Phone number is required" });
    }

    // Validate phone number format (basic validation)
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phoneNumber.replace(/\s/g, ""))) {
      return res.status(400).json({ message: "Invalid phone number format" });
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Delete any existing OTPs for this phone number
    await OTP.deleteMany({ phoneNumber, verified: false });

    // Create new OTP record
    const otpRecord = new OTP({
      phoneNumber,
      otp: otpCode,
      otpExpiry,
      purpose: purpose === "register" ? "register" : "login",
    });

    await otpRecord.save();

    // Send OTP via Twilio
    try {
      await twilioClient.messages.create({
        body: `Your OTP for Homely Heaven verification is: ${otpCode}. Valid for 10 minutes.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phoneNumber,
      });

      res.status(200).json({
        message: "OTP sent successfully",
        phoneNumber,
      });
    } catch (twilioError) {
      console.error("Twilio error:", twilioError);
      // Delete OTP record if Twilio fails
      await OTP.deleteOne({ _id: otpRecord._id });
      res.status(500).json({
        message: "Failed to send OTP",
        error: twilioError.message,
      });
    }
  } catch (error) {
    console.error("OTP generation error:", error);
    res.status(500).json({ message: "Failed to generate OTP", error: error.message });
  }
});

// Verify OTP
router.post("/verify-otp", async (req, res) => {
  try {
    const { phoneNumber, otp } = req.body;

    if (!phoneNumber || !otp) {
      return res.status(400).json({ message: "Phone number and OTP are required" });
    }

    // Find OTP record
    const otpRecord = await OTP.findOne({
      phoneNumber,
      otp,
      verified: false,
    });

    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (new Date() > otpRecord.otpExpiry) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ message: "OTP has expired. Please request a new OTP." });
    }

    // Find user
    const user = await User.findOne({ phoneNumber });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Mark OTP as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Update user phone verification status
    user.isPhoneVerified = true;
    await user.save();

    // Generate JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.status(200).json({
      message: "OTP verified successfully",
      token,
      user: {
        _id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        isPhoneVerified: user.isPhoneVerified,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("OTP verification error:", error);
    res.status(500).json({ message: "OTP verification failed", error: error.message });
  }
});

// Verify OTP during registration
router.post("/verify-otp-register", async (req, res) => {
  try {
    const { phoneNumber, otp, firstName, lastName, email, password } = req.body;

    if (!phoneNumber || !otp || !firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    // Validate password strength
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phoneNumber }],
    });

    if (existingUser) {
      return res.status(409).json({ message: "User already exists with this email or phone number" });
    }

    // Verify OTP
    const otpRecord = await OTP.findOne({
      phoneNumber,
      otp,
      verified: false,
      purpose: "register",
    });

    if (!otpRecord) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (new Date() > otpRecord.otpExpiry) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return res.status(400).json({ message: "OTP has expired. Please request a new OTP." });
    }

    // Mark OTP as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Create new user
    const bcrypt = require("bcryptjs");
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      phoneNumber,
      isPhoneVerified: true,
      role: "user",
    });

    await newUser.save();

    // Generate JWT token
    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET);

    res.status(200).json({
      message: "Registration successful and phone verified",
      token,
      user: {
        _id: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        phoneNumber: newUser.phoneNumber,
        isPhoneVerified: newUser.isPhoneVerified,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error("Registration with OTP error:", error);
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
});

module.exports = router;

