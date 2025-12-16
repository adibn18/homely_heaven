const mongoose = require("mongoose");
const colors = require("colors");
const { initGridFS } = require("./gridfs");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log(
      `Connected To Mongodb Database ${mongoose.connection.host}`.bgMagenta
        .white
    );
    
    // Initialize GridFS after connection
    mongoose.connection.once("open", () => {
      initGridFS();
    });
    
    // If already connected, initialize immediately
    if (mongoose.connection.readyState === 1) {
      initGridFS();
    }
  } catch (error) {
    console.log(`Mongodb Database Error ${error}`.bgRed.white);
  }
};

module.exports = connectDB;