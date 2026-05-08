import Cart from "../models/Cart.js";
import Book from "../models/Book.js";

const cartWithBooks = async (userId) => {
  const cart = await Cart.findOne({ user: userId }).populate("items.book");
  return (
    cart ||
    {
      user: userId,
      items: [],
    }
  );
};

export const getCart = async (req, res) => {
  try {
    console.log("[Cart] Fetching cart for user:", req.user._id);
    const cart = await cartWithBooks(req.user._id);
    console.log("[Cart] Cart fetched, items:", cart.items?.length || 0);
    return res.json(cart);
  } catch (error) {
    console.error("[Cart] Error fetching cart:", error);
    return res.status(500).json({ message: "Failed to fetch cart", error: error.message });
  }
};

export const addToCart = async (req, res) => {
  try {
    const { bookId, quantity = 1 } = req.body;
    console.log("[Cart] Adding book:", bookId, "quantity:", quantity);
    const book = await Book.findById(bookId);

    if (!book) {
      console.log("[Cart] Book not found:", bookId);
      return res.status(404).json({ message: "Book not found" });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
      console.log("[Cart] New cart created for user");
    }

    const existingIndex = cart.items.findIndex((item) => item.book.toString() === bookId);
    if (existingIndex > -1) {
      cart.items[existingIndex].quantity += quantity;
      console.log("[Cart] Quantity updated for existing item");
    } else {
      cart.items.push({ book: bookId, quantity });
      console.log("[Cart] New item added to cart");
    }

    await cart.save();
    const updated = await cartWithBooks(req.user._id);
    console.log("[Cart] ✓ Item added, total items:", updated.items?.length);
    return res.json(updated);
  } catch (error) {
    console.error("[Cart] Error adding item:", error);
    return res.status(400).json({ message: "Failed to add item", error: error.message });
  }
};

export const updateCartItem = async (req, res) => {
  try {
    const { bookId, quantity } = req.body;
    console.log("[Cart] Updating book:", bookId, "new quantity:", quantity);
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      console.log("[Cart] Cart not found");
      return res.status(404).json({ message: "Cart not found" });
    }

    const item = cart.items.find((cartItem) => cartItem.book.toString() === bookId);
    if (!item) {
      console.log("[Cart] Item not found in cart:", bookId);
      return res.status(404).json({ message: "Cart item not found" });
    }

    item.quantity = Math.max(1, quantity);
    await cart.save();

    const updated = await cartWithBooks(req.user._id);
    console.log("[Cart] ✓ Item updated");
    return res.json(updated);
  } catch (error) {
    console.error("[Cart] Error updating item:", error);
    return res.status(400).json({ message: "Failed to update cart", error: error.message });
  }
};

export const removeCartItem = async (req, res) => {
  try {
    const { bookId } = req.params;
    console.log("[Cart] Removing book:", bookId);
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      console.log("[Cart] Cart not found");
      return res.status(404).json({ message: "Cart not found" });
    }

    const beforeCount = cart.items.length;
    cart.items = cart.items.filter((item) => item.book.toString() !== bookId);
    await cart.save();

    const updated = await cartWithBooks(req.user._id);
    console.log("[Cart] ✓ Item removed, items before:", beforeCount, "after:", updated.items?.length);
    return res.json(updated);
  } catch (error) {
    console.error("[Cart] Error removing item:", error);
    return res.status(400).json({ message: "Failed to remove item", error: error.message });
  }
};

export const clearCart = async (req, res) => {
  try {
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }, { upsert: true, new: true });
    const updated = await cartWithBooks(req.user._id);
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: "Failed to clear cart", error: error.message });
  }
};
