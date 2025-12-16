const router = require("express").Router();
const upload = require("../utils/upload");

const Listing = require("../models/Listing");
const User = require("../models/User");
const { verifyToken } = require("../middleware/auth");

/* CREATE LISTING */
router.post("/create", verifyToken, upload.array("listingPhotos"), async (req, res) => {
  try {
    /* Take the information from the form */
    const {
      category,
      type,
      streetAddress,
      aptSuite,
      city,
      province,
      country,
      guestCount,
      bedroomCount,
      bedCount,
      bathroomCount,
      amenities,
      title,
      description,
      highlight,
      highlightDesc,
      price,
    } = req.body;

    // Validate required fields
    if (!category || !type || !streetAddress || !city || !province || !country || 
        !guestCount || !bedroomCount || !bedCount || !bathroomCount || !title || 
        !description || !highlight || !highlightDesc || !price) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Validate numeric fields
    if (isNaN(guestCount) || isNaN(bedroomCount) || isNaN(bedCount) || 
        isNaN(bathroomCount) || isNaN(price)) {
      return res.status(400).json({ message: "Invalid numeric values" });
    }

    const listingPhotos = req.files;

    if (!listingPhotos || listingPhotos.length === 0) {
      return res.status(400).json({ message: "At least one listing photo is required" });
    }

    // Extract GridFS file IDs and paths
    const listingPhotoIds = listingPhotos.map((file) => file.id).filter(Boolean);
    const listingPhotoPaths = listingPhotos.map((file) => file.filename || ""); // For backward compatibility

    // Use authenticated user as creator
    const creator = req.user._id;

    const newListing = new Listing({
      creator,
      category,
      type,
      streetAddress,
      aptSuite: aptSuite || "",
      city,
      province,
      country,
      guestCount: parseInt(guestCount),
      bedroomCount: parseInt(bedroomCount),
      bedCount: parseInt(bedCount),
      bathroomCount: parseInt(bathroomCount),
      amenities: amenities ? (Array.isArray(amenities) ? amenities : JSON.parse(amenities)) : [],
      listingPhotoPaths,
      listingPhotoIds,
      title,
      description,
      highlight,
      highlightDesc,
      price: parseFloat(price),
    });

    await newListing.save();

    // Populate creator before sending response
    await newListing.populate("creator", "firstName lastName email");

    res.status(201).json(newListing);
  } catch (err) {
    console.error("Listing creation error:", err);
    res.status(500).json({ message: "Failed to create listing", error: err.message });
  }
});

/* GET lISTINGS BY CATEGORY */
router.get("/", async (req, res) => {
  const qCategory = req.query.category

  try {
    let listings
    if (qCategory) {
      listings = await Listing.find({ category: qCategory }).populate("creator")
    } else {
      listings = await Listing.find().populate("creator")
    }

    res.status(200).json(listings)
  } catch (err) {
    res.status(404).json({ message: "Fail to fetch listings", error: err.message })
    console.log(err)
  }
})

/* GET LISTINGS BY SEARCH */
router.get("/search/:search", async (req, res) => {
  const { search } = req.params

  try {
    let listings = []

    if (search === "all") {
      listings = await Listing.find().populate("creator")
    } else {
      listings = await Listing.find({
        $or: [
          { category: {$regex: search, $options: "i" } },
          { title: {$regex: search, $options: "i" } },
          { city: {$regex: search, $options: "i" } },
          { province: {$regex: search, $options: "i" } }
        ]
      }).populate("creator")
    }

    res.status(200).json(listings)
  } catch (err) {
    res.status(404).json({ message: "Fail to fetch listings", error: err.message })
    console.log(err)
  }
})

/* LISTING DETAILS */
router.get("/:listingId", async (req, res) => {
  try {
    const { listingId } = req.params
    const listing = await Listing.findById(listingId).populate("creator")
    res.status(202).json(listing)
  } catch (err) {
    res.status(404).json({ message: "Listing can not found!", error: err.message })
  }
})

module.exports = router
