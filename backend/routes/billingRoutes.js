import express from "express";
import billingController from "../controllers/billingController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();


// Create Bill
router.post(
  "/",
  authMiddleware,
  roleMiddleware("admin", "manager", "receptionist"),
  billingController.createBilling
);


// Get All Bills
router.get(
  "/",
  authMiddleware,
  roleMiddleware("admin", "manager", "receptionist", "guest"),
  billingController.getBillings
);


// Get Invoice
router.get(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "manager", "receptionist", "guest"),
  billingController.getInvoice
);


// Update Payment
router.put(
  "/:id/payment",
  authMiddleware,
  roleMiddleware("admin", "manager", "receptionist"),
  billingController.updatePayment
);

// Send Invoice via Email
router.post(
  "/:id/send-invoice",
  authMiddleware,
  roleMiddleware("admin", "manager", "receptionist"),
  billingController.sendInvoice
);


export default router;
