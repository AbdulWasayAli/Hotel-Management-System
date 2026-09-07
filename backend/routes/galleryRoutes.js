import express from "express";
import galleryController from "../controllers/galleryController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public route - get all active images
router.get("/", galleryController.getAllImages);

// Admin routes
router.get(
  "/admin",
  authMiddleware,
  roleMiddleware("admin"),
  galleryController.getAdminImages
);

router.post(
  "/admin",
  authMiddleware,
  roleMiddleware("admin"),
  galleryController.uploadImage
);

router.put(
  "/admin/:id",
  authMiddleware,
  roleMiddleware("admin"),
  galleryController.updateImage
);

router.delete(
  "/admin/:id",
  authMiddleware,
  roleMiddleware("admin"),
  galleryController.deleteImage
);

export default router;
