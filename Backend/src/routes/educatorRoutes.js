import express from "express";
import {
  createEducator,
  deleteEducator,
  getCategories,
  getEducatorById,
  getEducators,
  updateEducator,
} from "../controllers/educatorController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/categories", getCategories);
router.get("/", getEducators);
router.get("/:id", getEducatorById);
router.post("/", protect, adminOnly, createEducator);
router.put("/:id", protect, adminOnly, updateEducator);
router.delete("/:id", protect, adminOnly, deleteEducator);

export default router;
