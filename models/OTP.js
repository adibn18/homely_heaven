const mongoose = require("mongoose");

const OTPSchema = new mongoose.Schema({
  phoneNumber: {
    type: String,
    required: true,
    index: true,
  },
  otp: {
    type: String,
    required: true,
  },
  otpExpiry: {
    type: Date,
    required: true,
    index: { expireAfterSeconds: 0 }, // Auto-delete expired OTPs
  },
  purpose: {
    type: String,
    enum: ["login", "register", "verify"],
    default: "verify",
  },
  verified: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

const OTP = mongoose.model("OTP", OTPSchema);
module.exports = OTP;

