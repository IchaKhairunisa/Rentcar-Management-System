import express from "express";

import {
  getDashboardSummary,
  getRecentBookings,
} from "../controllers/dashboardController.js";

const router = express.Router();

router.get("/summary", getDashboardSummary);

router.get(
  "/recent-bookings",
  getRecentBookings
);

export default router;