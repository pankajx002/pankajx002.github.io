import express from "express";
import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "../controllers/cartController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Important: More specific routes must come BEFORE generic ones to avoid conflicts
router.get("/", getCart);
router.post("/add", addToCart);
router.put("/update", updateCartItem);
router.delete("/clear", clearCart); // Specific route BEFORE generic :bookId
router.delete("/:bookId", removeCartItem);

export default router;
