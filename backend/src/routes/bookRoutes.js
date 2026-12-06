import express from "express";
import { v2 as cloudinary } from "cloudinary";
import Book from "../models/Book.js";
import protectRoute from "../middleware/auth.protectRoute.js";

const router = express.Router();

// ─────────────────────────────────────────────────────────────
// CREATE BOOK
// ─────────────────────────────────────────────────────────────
router.post("/", protectRoute, async (req, res) => {
  try {
    const { title, caption, rating, image } = req.body;

    if (!title || !caption || !rating || !image) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 🔍 Log image size so Render logs reveal if body is truncated or huge
    console.log("Image payload size:", Math.round(image.length / 1024), "KB");

    if (typeof image !== "string" || !image.startsWith("data:image")) {
      return res.status(400).json({ message: "Invalid image format" });
    }

    if (image.length > 8 * 1024 * 1024) {
      return res.status(413).json({ message: "Image too large (max ~6MB)" });
    }

    // Cloudinary upload — properly awaited
    const uploadResponse = await cloudinary.uploader.upload(image, {
      folder: "bookend/books",
      resource_type: "image",
    });

    console.log("Cloudinary upload OK:", uploadResponse.secure_url);

    const newBook = new Book({
      title,
      caption,
      rating: Number(rating),
      image: uploadResponse.secure_url,
      user: req.user._id,
    });
    await newBook.save();

    res.status(201).json(newBook);
  } catch (error) {
    // 🔍 Log the REAL cause so Render logs tell you what broke
    console.error("CREATE BOOK ERROR:", error);
    console.error("Message:", error.message);
    if (error.http_code) console.error("Cloudinary HTTP code:", error.http_code);
    if (error.name) console.error("Error name:", error.name);

    return res.status(500).json({
      message: error.message || "Failed to create book",
    });
  }
});

// ─────────────────────────────────────────────────────────────
// LIST BOOKS (pagination)
// ─────────────────────────────────────────────────────────────
router.get("/", protectRoute, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    const books = await Book.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("user", "username profileImage");

    const totalBook = await Book.countDocuments();

    res.json({
      books,
      currentPage: page,
      totalBook,
      totalPages: Math.ceil(totalBook / limit),
    });
  } catch (error) {
    console.error("LIST BOOKS ERROR:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// ─────────────────────────────────────────────────────────────
// USER'S OWN BOOKS
// ─────────────────────────────────────────────────────────────
router.get("/user", protectRoute, async (req, res) => {
  try {
    const books = await Book.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    console.error("USER BOOKS ERROR:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// ─────────────────────────────────────────────────────────────
// DELETE BOOK
// ─────────────────────────────────────────────────────────────
router.delete("/:id", protectRoute, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });

    if (book.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You are not the owner of this book" });
    }

    // Delete Cloudinary image if present
    if (book.image && book.image.includes("cloudinary")) {
      try {
        const parts = book.image.split("/upload/");
        if (parts[1]) {
          const publicId = parts[1]
            .replace(/^v\d+\//, "")
            .replace(/\.[^/.]+$/, "");
          await cloudinary.uploader.destroy(publicId);
        }
      } catch (deleteError) {
        console.error("Cloudinary delete failed:", deleteError);
      }
    }

    await book.deleteOne();
    res.json({ message: "Deleted successfully" });
  } catch (error) {
    console.error("DELETE BOOK ERROR:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

export default router;