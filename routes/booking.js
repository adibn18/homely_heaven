const router = require("express").Router()

const Booking = require("../models/Booking")
const { verifyToken } = require("../middleware/auth")

// Helper function to parse date string to Date object
function parseDate(dateString) {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    throw new Error("Invalid date format");
  }
  return date;
}

// Check if two date ranges overlap
function datesOverlap(start1, end1, start2, end2) {
  const startDate1 = parseDate(start1);
  const endDate1 = parseDate(end1);
  const startDate2 = parseDate(start2);
  const endDate2 = parseDate(end2);

  return (
    (startDate1 <= endDate2 && startDate1 >= startDate2) ||
    (endDate1 >= startDate2 && endDate1 <= endDate2) ||
    (startDate1 <= startDate2 && endDate1 >= endDate2)
  );
}

/* CREATE BOOKING */
router.post("/create", verifyToken, async (req, res) => {
  try {
    const { customerId, hostId, listingId, startDate, endDate, totalPrice } = req.body;

    // Validate required fields
    if (!customerId || !hostId || !listingId || !startDate || !endDate || !totalPrice) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Verify customerId matches authenticated user
    if (customerId !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only create bookings for yourself" });
    }

    // Validate dates
    const start = parseDate(startDate);
    const end = parseDate(endDate);
    
    if (start >= end) {
      return res.status(400).json({ message: "End date must be after start date" });
    }

    if (start < new Date()) {
      return res.status(400).json({ message: "Start date cannot be in the past" });
    }

    // Check for overlapping bookings
    const existingBookings = await Booking.find({
      listingId: listingId,
      paymentStatus: { $ne: "failed" }, // Only check non-failed bookings
    });

    for (let booking of existingBookings) {
      if (datesOverlap(startDate, endDate, booking.startDate, booking.endDate)) {
        return res.status(409).json({ message: "Property is already booked for these dates" });
      }
    }

    const newBooking = new Booking({
      customerId,
      hostId,
      listingId,
      startDate,
      endDate,
      totalPrice,
      paymentStatus: "pending",
    });

    await newBooking.save();
    res.status(201).json(newBooking);
  } catch (err) {
    console.error("Booking creation error:", err);
    if (err.message === "Invalid date format") {
      return res.status(400).json({ message: "Invalid date format" });
    }
    res.status(500).json({ message: "Failed to create booking", error: err.message });
  }
});

/* GET BOOKING BY ID */
router.get("/:bookingId", verifyToken, async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId)
      .populate("customerId", "firstName lastName email")
      .populate("hostId", "firstName lastName email")
      .populate("listingId");
    
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    
    // Verify ownership (customer, host, or admin)
    const isOwner = 
      booking.customerId._id.toString() === req.user._id.toString() ||
      booking.hostId._id.toString() === req.user._id.toString() ||
      req.user.role === "admin";
    
    if (!isOwner) {
      return res.status(403).json({ message: "Access denied" });
    }
    
    res.status(200).json(booking);
  } catch (err) {
    console.error("Booking fetch error:", err);
    res.status(500).json({ message: "Failed to fetch booking", error: err.message });
  }
});

module.exports = router