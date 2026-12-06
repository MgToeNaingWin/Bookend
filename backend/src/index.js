import express from "express";
import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import authRoutes from "./routes/authRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import cors from "cors";

import { connectDB } from "./lib/db.js";
import job from "./lib/cron.js";

const app = express();
const Port = process.env.PORT || 3000;

// ─────────────────────────────────────────────────────────────
// Cloudinary config — MUST run at startup, before any route
// ─────────────────────────────────────────────────────────────
const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
  process.env;

console.log("=== Cloudinary env check ===");
console.log("CLOUDINARY_CLOUD_NAME:", CLOUDINARY_CLOUD_NAME || "❌ MISSING");
console.log("CLOUDINARY_API_KEY:", CLOUDINARY_API_KEY ? "✅ set" : "❌ MISSING");
console.log(
  "CLOUDINARY_API_SECRET:",
  CLOUDINARY_API_SECRET ? "✅ set" : "❌ MISSING"
);
console.log("============================");

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  console.error(
    "⚠️  Cloudinary env vars are missing. Image uploads WILL FAIL. " +
      "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET."
  );
}

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
  secure: true,
});

// Verify config actually took effect
console.log("Cloudinary config applied:", {
  cloud_name: cloudinary.config().cloud_name ? "✅" : "❌",
  api_key: cloudinary.config().api_key ? "✅" : "❌",
  api_secret: cloudinary.config().api_secret ? "✅" : "❌",
});

job.start();

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(cors());

app.use("/api/auth/", authRoutes);
app.use("/api/books/", bookRoutes);

app.listen(Port, "0.0.0.0", () => {
  console.log(`The server is running on ${Port}`);
  connectDB();
});