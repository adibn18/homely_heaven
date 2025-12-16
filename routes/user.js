const router = require("express").Router()

const Booking = require("../models/Booking")
const User = require("../models/User")
const Listing = require("../models/Listing")
const { verifyToken, isAdminOrOwner } = require("../middleware/auth")

/* GET WISHLIST */
router.get("/:userId/wishList", verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Verify ownership or admin access
    if (userId !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const user = await User.findById(userId).populate("wishList");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user.wishList || []);
  } catch (err) {
    console.error("Wishlist fetch error:", err);
    res.status(500).json({ message: "Failed to fetch wishlist", error: err.message });
  }
});

/* GET TRIP LIST */
router.get("/:userId/trips", verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Verify ownership or admin access
    if (userId !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const trips = await Booking.find({ customerId: userId })
      .populate("customerId", "firstName lastName email")
      .populate("hostId", "firstName lastName email")
      .populate("listingId")
      .sort({ createdAt: -1 });
    
    res.status(200).json(trips);
  } catch (err) {
    console.error("Trips fetch error:", err);
    res.status(500).json({ message: "Failed to fetch trips", error: err.message });
  }
});

/* ADD LISTING TO WISHLIST */
router.patch("/:userId/:listingId", verifyToken, async (req, res) => {
  try {
    const { userId, listingId } = req.params;
    
    // Verify ownership
    if (userId !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only modify your own wishlist" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    // Check if listing is already in wishlist
    const favoriteIndex = user.wishList.findIndex(
      (item) => item._id && item._id.toString() === listingId
    );

    if (favoriteIndex !== -1) {
      user.wishList.splice(favoriteIndex, 1);
      await user.save();
      res.status(200).json({ 
        message: "Listing removed from wishlist", 
        wishList: user.wishList 
      });
    } else {
      user.wishList.push(listing._id);
      await user.save();
      await user.populate("wishList");
      res.status(200).json({ 
        message: "Listing added to wishlist", 
        wishList: user.wishList 
      });
    }
  } catch (err) {
    console.error("Wishlist update error:", err);
    res.status(500).json({ message: "Failed to update wishlist", error: err.message });
  }
});

/* GET PROPERTY LIST */
router.get("/:userId/properties", verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Verify ownership or admin access
    if (userId !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const properties = await Listing.find({ creator: userId })
      .populate("creator", "firstName lastName email")
      .sort({ createdAt: -1 });
    
    res.status(200).json(properties);
  } catch (err) {
    console.error("Properties fetch error:", err);
    res.status(500).json({ message: "Failed to fetch properties", error: err.message });
  }
});

/* GET RESERVATION LIST */
router.get("/:userId/reservations", verifyToken, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Verify ownership or admin access
    if (userId !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const reservations = await Booking.find({ hostId: userId })
      .populate("customerId", "firstName lastName email")
      .populate("hostId", "firstName lastName email")
      .populate("listingId")
      .sort({ createdAt: -1 });
    
    res.status(200).json(reservations);
  } catch (err) {
    console.error("Reservations fetch error:", err);
    res.status(500).json({ message: "Failed to fetch reservations", error: err.message });
  }
});


module.exports = router
