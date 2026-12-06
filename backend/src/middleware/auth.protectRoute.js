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

    // Find user
    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User for this token no longer exists" });
    }

    req.user = user; // ← was `res.user` (bug #2)
    next();
  } catch (error) {
    console.error("protectRoute error:", error.message);
    return res.status(401).json({ message: "Your token is not valid" });
  }
};

export default protectRoute;