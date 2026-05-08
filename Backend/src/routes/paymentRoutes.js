import express from "express";
import { createRazorpayOrder } from "../controllers/paymentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/razorpay-order", protect, createRazorpayOrder);
router.post("/create-order", protect, createRazorpayOrder); // Backward compatibility

export default router;
