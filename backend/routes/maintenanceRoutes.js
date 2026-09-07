import express from "express";

import maintenanceController from "../controllers/maintenanceController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const {
  createMaintenance,
  getMaintenance,
  getMaintenanceById,
  updateMaintenance,
  updateMaintenanceStatus,
  deleteMaintenance,
} = maintenanceController;

const router = express.Router();

// =====================================================
// CREATE MAINTENANCE REQUEST
// Admin / Manager / Receptionist / Maintenance
// =====================================================

router.post(
  "/",
  authMiddleware,
  roleMiddleware(
    "admin",
    "manager",
    "receptionist",
    "maintenance",
    "guest"
  ),
  createMaintenance
);

// =====================================================
// GET ALL MAINTENANCE REQUESTS
// Admin / Manager / Maintenance / Housekeeping
// =====================================================

router.get(
  "/",
  authMiddleware,
  roleMiddleware(
    "admin",
    "manager",
    "maintenance",
    "housekeeping"
  ),
  getMaintenance
);

// =====================================================
// GET SINGLE MAINTENANCE REQUEST
// Admin / Manager / Maintenance
// =====================================================

router.get(
  "/:id",
  authMiddleware,
  roleMiddleware(
    "admin",
    "manager",
    "maintenance"
  ),
  getMaintenanceById
);

// =====================================================
// UPDATE MAINTENANCE
// Admin / Manager / Maintenance
// =====================================================

router.put(
  "/:id",
  authMiddleware,
  roleMiddleware(
    "admin",
    "manager",
    "maintenance"
  ),
  updateMaintenance
);

// =====================================================
// UPDATE STATUS
// Pending → In Progress → Resolved
// =====================================================

router.put(
  "/:id/status",
  authMiddleware,
  roleMiddleware(
    "admin",
    "manager",
    "maintenance"
  ),
  updateMaintenanceStatus
);

// =====================================================
// DELETE
// Admin / Manager only
// =====================================================

router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware(
    "admin",
    "manager"
  ),
  deleteMaintenance
);

export default router;