import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import guestRoutes from "./routes/guestRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import reservationRoutes from "./routes/reservationRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import billingRoutes from "./routes/billingRoutes.js";
import housekeepingRoutes from "./routes/housekeepingRoutes.js";
import maintenanceRoutes from "./routes/maintenanceRoutes.js";
import guestServiceRoutes from "./routes/guestServiceRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import systemRoutes from "./routes/systemRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import galleryRoutes from "./routes/galleryRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const app = express();

// Middleware
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map((url) => url.trim().replace(/\/$/, ""))
  : null;

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || !allowedOrigins || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);
app.use(express.json());

// Database Middleware (ensures DB is connected on Vercel serverless cold starts)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("Database connection error:", err);
    res.status(500).json({ message: "Database connection failed" });
  }
});

// Health / Root Route
app.get("/", (req, res) => {
  res.json({
    message: "Hotel Management System API is running",
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/guests", guestRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/housekeeping", housekeepingRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/guest-services", guestServiceRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/settings", systemRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/feedback", feedbackRoutes);

// TEST ROUTE
app.get("/api/test", (req, res) => {
  res.json({
    message: "API working",
  });
});

// Start Server (local / non-serverless environments)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server is Running on port ${PORT}`);
  });
}

export default app;
