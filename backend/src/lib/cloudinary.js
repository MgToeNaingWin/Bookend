import { v2 as cloudinary } from "cloudinary";
import "dotenv/config";               // loads .env synchronously — do this FIRST
import fs from "fs";

// Validate env vars up front so misconfigs fail loudly
const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
  process.env;

if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
  console.error(
    "⚠️  Missing Cloudinary env vars. Set CLOUDINARY_CLOUD_NAME, " +
      "CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET in .env / Render."
  );
}

cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
  secure: true,
});

export const uploadFileToCloudinary = async (filePath) => {
  let uploadedUrl = null;
  try {
    if (!filePath) return null;

    const response = await cloudinary.uploader.upload(filePath, {
      resource_type: "auto",
    });

    console.log("File upload complete:", response.secure_url);
    uploadedUrl = response.secure_url;
    return uploadedUrl;
  } catch (error) {
    console.error("Cloudinary upload failed:", error.message);
    console.error("Full error:", error);
    return null;
  } finally {
    // Always clean up the temp file — but don't crash if it's gone
    try {
      if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch (cleanupError) {
      console.error("Temp file cleanup failed:", cleanupError.message);
    }
  }
};