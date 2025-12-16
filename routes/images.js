const router = require("express").Router();
const mongoose = require("mongoose");
const { getGridFS } = require("../config/gridfs");

// Serve image from GridFS
router.get("/:imageId", async (req, res) => {
  try {
    const { imageId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(imageId)) {
      return res.status(400).json({ message: "Invalid image ID" });
    }

    const { gridFSBucket } = getGridFS();

    // Check if file exists
    const files = await gridFSBucket.find({ _id: new mongoose.Types.ObjectId(imageId) }).toArray();
    
    if (!files || files.length === 0) {
      return res.status(404).json({ message: "Image not found" });
    }

    const file = files[0];

    // Set appropriate headers
    res.set({
      "Content-Type": file.contentType || "image/jpeg",
      "Content-Length": file.length,
      "Cache-Control": "public, max-age=31536000", // 1 year cache
    });

    // Stream the file
    const downloadStream = gridFSBucket.openDownloadStream(new mongoose.Types.ObjectId(imageId));
    downloadStream.pipe(res);

    downloadStream.on("error", (error) => {
      console.error("Error streaming image:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Error streaming image" });
      }
    });
  } catch (error) {
    console.error("Error serving image:", error);
    res.status(500).json({ message: "Error serving image", error: error.message });
  }
});

module.exports = router;

