import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import db from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";

import dashboardRoutes from "./routes/dashboardRoutes.js";
import mobilRoutes from "./routes/mobilRoutes.js";
import supplierRoutes from "./routes/supplierRoutes.js";
import pelangganRoutes from "./routes/pelangganRoutes.js";
import pemesananRoutes from "./routes/pemesananRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());


// =========================
// ROOT
// =========================

app.get("/", (req, res) => {
  res.json({
    message: "Icha Rentcar API berjalan",
  });
});


// =========================
// HEALTH CHECK
// =========================

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.json({
      status: "ok",
      database: "connected",
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      status: "error",
      database: "disconnected",
    });
  }
});


// =========================
// AUTH
// =========================

app.use(
  "/api/auth",
  authRoutes
);


// =========================
// PROTECTED ROUTES
// =========================

app.use(
  "/api/dashboard",
  authMiddleware,
  dashboardRoutes
);

app.use(
  "/api/mobil",
  authMiddleware,
  mobilRoutes
);

app.use(
  "/api/supplier",
  authMiddleware,
  supplierRoutes
);

app.use(
  "/api/pelanggan",
  authMiddleware,
  pelangganRoutes
);

app.use(
  "/api/pemesanan",
  authMiddleware,
  pemesananRoutes
);


// =========================
// SERVER
// =========================

app.listen(PORT, () => {
  console.log(
    `Server berjalan di http://localhost:${PORT}`
  );
});