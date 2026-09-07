import express from "express";
import upload from "../config/upload.js";
import uploadController from "../controllers/uploadController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, upload.single("image"), uploadController.uploadImage);
router.delete("/:public_id", authMiddleware, uploadController.deleteImage);

export default router;
