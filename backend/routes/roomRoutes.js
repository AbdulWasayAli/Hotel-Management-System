import express from "express";
import roomController from "../controllers/roomController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// Public routes (bina auth ke)
router.get("/public", roomController.getRooms);
router.get("/public/:id", roomController.getRoomById);

// Protected routes (auth zaroori hai)
router.post(
    "/",
    authMiddleware,
    roleMiddleware("admin", "manager"),
    roomController.createRoom
);

router.get(
    "/",
    authMiddleware,
    roleMiddleware("admin", "manager", "receptionist", "housekeeping", "guest"),
    roomController.getRooms
);

router.get(
    "/:id",
    authMiddleware,
    roleMiddleware("admin", "manager", "receptionist", "housekeeping"),
    roomController.getRoomById
);

router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("admin", "manager"),
    roomController.updateRoom
);

router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("admin", "manager"),
    roomController.deleteRoom
);

export default router;