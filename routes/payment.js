const router = require("express").Router();
const Razorpay = require("razorpay");
const crypto = require("crypto");
const Payment = require("../models/payment");
const Booking = require("../models/Booking");
const { verifyToken } = require("../middleware/auth");

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Create Razorpay order
router.post("/create-order", verifyToken, async (req, res) => {
  try {
    const { amount, bookingId } = req.body;

    if (!amount || !bookingId) {
      return res.status(400).json({ message: "Amount and bookingId are required" });
    }

    // Verify booking exists and belongs to user
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only create orders for your own bookings" });
    }

    if (booking.paymentStatus === "completed") {
      return res.status(400).json({ message: "Booking is already paid" });
    }

    // Verify amount matches
    if (Math.abs(booking.totalPrice - amount) > 0.01) {
      return res.status(400).json({ message: "Amount does not match booking total" });
    }

    const options = {
      amount: Math.round(amount * 100), // Convert to paise
      currency: "INR",
      receipt: `receipt_${bookingId}_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (error) {
    console.error("Razorpay order creation error:", error);
    res.status(500).json({ message: "Failed to create order", error: error.message });
  }
});

// Verify payment and save to database
router.post("/verify-payment", verifyToken, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId, amount } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !bookingId || !amount) {
      return res.status(400).json({ message: "All payment details are required" });
    }

    // Verify booking exists and belongs to user
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only pay for your own bookings" });
    }

    if (booking.paymentStatus === "completed") {
      return res.status(400).json({ message: "Booking is already paid" });
    }

    // Verify amount matches booking total
    if (Math.abs(booking.totalPrice - amount) > 0.01) {
      return res.status(400).json({ message: "Payment amount does not match booking total" });
    }

    // Verify signature
    const text = `${razorpay_order_id}|${razorpay_payment_id}`;
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment signature" });
    }

    // Check if payment already exists
    const existingPayment = await Payment.findOne({ razorpay_payment_id });
    if (existingPayment) {
      return res.status(400).json({ message: "Payment already processed" });
    }

    // Create payment record
    const payment = new Payment({
      bookingId,
      userId: req.user._id,
      amount,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      status: "completed",
    });

    await payment.save();

    // Update booking payment status
    booking.paymentStatus = "completed";
    booking.paymentId = payment._id;
    await booking.save();

    res.status(200).json({
      message: "Payment verified and saved successfully",
      payment,
      booking,
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    res.status(500).json({ message: "Payment verification failed", error: error.message });
  }
});

// Get payment history for a user
router.get("/history", verifyToken, async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .populate("bookingId")
      .sort({ date: -1 });

    res.status(200).json(payments);
  } catch (error) {
    console.error("Error fetching payment history:", error);
    res.status(500).json({ message: "Failed to fetch payment history", error: error.message });
  }
});

// Get all payments (admin only)
router.get("/all", verifyToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    const payments = await Payment.find()
      .populate("userId", "firstName lastName email")
      .populate("bookingId")
      .sort({ date: -1 });

    res.status(200).json(payments);
  } catch (error) {
    console.error("Error fetching all payments:", error);
    res.status(500).json({ message: "Failed to fetch payments", error: error.message });
  }
});

module.exports = router;

