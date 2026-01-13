const jwt = require("jsonwebtoken");
const User = require("../models/User"); // ⚠️ absolute path mat use karo

const auth = async (req, res, next) => {
  try {
    const authHeader =
      req.headers.authorization || req.headers.Authorization;

    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }

    // Bearer token support
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : authHeader;

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // ❗ password EXCLUDE here (safe)
    const user = await User.findById(payload.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("auth middleware error:", err);
    return res.status(401).json({ message: "Invalid token" });
  }
};

module.exports = auth;
