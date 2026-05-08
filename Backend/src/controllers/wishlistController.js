import Wishlist from "../models/Wishlist.js";
import Book from "../models/Book.js";

export const getWishlist = async (req, res) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user.id }).populate("items.book");

    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user.id, items: [] });
      await wishlist.save();
    }

    res.status(200).json({ wishlist });
  } catch (error) {
    res.status(500).json({ message: "Error fetching wishlist", error: error.message });
  }
};

export const addToWishlist = async (req, res) => {
  try {
    const { bookId } = req.body;

    if (!bookId) {
      return res.status(400).json({ message: "Book ID is required" });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    let wishlist = await Wishlist.findOne({ user: req.user.id });

    if (!wishlist) {
      wishlist = new Wishlist({ user: req.user.id, items: [{ book: bookId }] });
    } else {
      const itemExists = wishlist.items.some((item) => item.book.toString() === bookId);
      if (itemExists) {
        return res.status(400).json({ message: "Book already in wishlist" });
      }
      wishlist.items.push({ book: bookId });
    }

    await wishlist.save();
    await wishlist.populate("items.book");

    res.status(201).json({
      message: "Book added to wishlist",
      wishlist,
    });
  } catch (error) {
    res.status(500).json({ message: "Error adding to wishlist", error: error.message });
  }
};

export const removeFromWishlist = async (req, res) => {
  try {
    const { bookId } = req.body;

    if (!bookId) {
      return res.status(400).json({ message: "Book ID is required" });
    }

    const wishlist = await Wishlist.findOne({ user: req.user.id });

    if (!wishlist) {
      return res.status(404).json({ message: "Wishlist not found" });
    }

    wishlist.items = wishlist.items.filter((item) => item.book.toString() !== bookId);
    await wishlist.save();
    await wishlist.populate("items.book");

    res.status(200).json({
      message: "Book removed from wishlist",
      wishlist,
    });
  } catch (error) {
    res.status(500).json({ message: "Error removing from wishlist", error: error.message });
  }
};

export const isInWishlist = async (req, res) => {
  try {
    const { bookId } = req.params;

    const wishlist = await Wishlist.findOne({ user: req.user.id });

    if (!wishlist) {
      return res.status(200).json({ inWishlist: false });
    }

    const inWishlist = wishlist.items.some((item) => item.book.toString() === bookId);

    res.status(200).json({ inWishlist });
  } catch (error) {
    res.status(500).json({ message: "Error checking wishlist", error: error.message });
  }
};
