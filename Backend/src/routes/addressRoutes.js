import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  addAddress,
  getAddresses,
  getDefaultAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../controllers/addressController.js";

const router = express.Router();

router.use(protect);

router.post("/", addAddress);
router.get("/", getAddresses);
router.get("/default", getDefaultAddress);
router.put("/:id", updateAddress);
router.delete("/:id", deleteAddress);
router.put("/:id/set-default", setDefaultAddress);

export default router;
