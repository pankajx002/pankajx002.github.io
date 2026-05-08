import express from "express";
import { createOrderFromCart, getUserOrders, updateOrderStatus, getAllOrders } from "../controllers/orderController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// User routes
router.post("/", createOrderFromCart);
router.get("/my", getUserOrders);

// Admin routes
router.get("/", adminOnly, getAllOrders);
router.put("/:orderId/status", adminOnly, updateOrderStatus);

export default router;
