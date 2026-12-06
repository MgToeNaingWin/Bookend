import jwt from "jsonwebtoken";
import User from "../models/User.js";

const protectRoute = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");

    if (!authHeader) {
      return res.status(401).json({ message: "No authorization header provided" });
    }

    // Expect: "Bearer <token>"
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      return res.status(401).json({ message: "You are not authorized" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 🔍 DIAGNOSTIC: this will print the full JWT payload in your backend console
    console.log("DECODED PAYLOAD:", decoded);

    // Accept both common shapes so a signing-route mismatch doesn't break you
    const userId = decoded.userId || decoded.id || decoded._id || decoded.sub;

    if (!userId) {
      console.error("JWT has no usable user id field. Payload was:", decoded);
      return res.status(401).json({ message: "Invalid token payload" });
    }

    // Find user
    const user = await User.findById(userId).select("-password");
    if (!user) {
      console.warn(`No user found for id: ${userId}`);
      return res
        .status(401)
        .json({ message: "Your session is out of date. Please log in again." });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("protectRoute error:", error.message);
    return res.status(401).json({ message: "Your token is not valid" });
  }
};

export default protectRoute;