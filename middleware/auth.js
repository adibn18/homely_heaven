const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verify JWT token
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1] || req.headers.authorization;

    if (!token) {
      return res.status(401).json({ message: "Access denied. No token provided." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    
    if (!user) {
      return res.status(401).json({ message: "Invalid token. User not found." });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token.", error: error.message });
  }
};

// Check if user is admin
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Access denied. Admin privileges required." });
  }
};

// Check if user is admin or owner
const isAdminOrOwner = (req, res, next) => {
  const userId = req.params.userId || req.body.userId || req.query.userId;
  
  if (req.user && (req.user.role === "admin" || req.user._id.toString() === userId)) {
    next();
  } else {
    res.status(403).json({ message: "Access denied. Insufficient privileges." });
  }
};

module.exports = { verifyToken, isAdmin, isAdminOrOwner };

