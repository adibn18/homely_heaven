const mongoose = require("mongoose");
const { GridFSBucket } = require("mongodb");

let gridFSBucket;

const initGridFS = () => {
  try {
    const conn = mongoose.connection;
    
    // Initialize GridFSBucket
    gridFSBucket = new GridFSBucket(conn.db, {
      bucketName: "uploads",
    });

    console.log("GridFS initialized successfully");
  } catch (error) {
    console.error("Error initializing GridFS:", error);
    throw error;
  }
};

const getGridFS = () => {
  if (!gridFSBucket) {
    throw new Error("GridFS not initialized. Call initGridFS() first.");
  }
  return { gridFSBucket };
};

module.exports = { initGridFS, getGridFS };

