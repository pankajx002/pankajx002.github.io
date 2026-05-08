import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  createCoupon,
  validateCoupon,
  getCoupons,
  updateCoupon,
  deleteCoupon,
} from "../controllers/couponController.js";

const router = express.Router();

// Public - validate coupon
router.post("/validate", validateCoupon);

// Admin only
router.post("/", protect, adminOnly, createCoupon);
router.get("/", protect, adminOnly, getCoupons);
router.put("/:id", protect, adminOnly, updateCoupon);
router.delete("/:id", protect, adminOnly, deleteCoupon);

export default router;
