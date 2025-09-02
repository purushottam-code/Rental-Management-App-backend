import { Router } from "express";
import authRoutes from "./auth";
import rentalRoutes from "./rental";
import uploadRoutes from "./upload";

const router = Router();

// Health check endpoint
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy",
    timestamp: new Date().toISOString(),
  });
});

// API routes
router.use("/auth", authRoutes);
router.use("/rentals", rentalRoutes);
router.use("/uploads", uploadRoutes);

export default router;
