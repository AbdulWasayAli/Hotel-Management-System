import express from "express";
import {
  submitFeedback,
  getPublicFeedbacks,
  getAllFeedbacks,
  toggleFeedback,
  deleteFeedback,
} from "../controllers/feedbackController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/", submitFeedback);
router.get("/public", getPublicFeedbacks);

// Admin routes
router.get("/", authMiddleware, getAllFeedbacks);
router.put("/:id/toggle", authMiddleware, toggleFeedback);
router.delete("/:id", authMiddleware, deleteFeedback);

export default router;
