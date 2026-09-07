import express from "express";
import systemController from "../controllers/systemController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// Get Settings (Admin aur Manager dekh sakte hain)
router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  systemController.getSettings
);

// Update Settings (Sirf aur sirf Admin change kar sakta hai)
router.put(
  "/",
  authMiddleware,
  roleMiddleware("admin"),
  systemController.updateSettings
);

export default router;