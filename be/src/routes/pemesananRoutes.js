import express from "express";

import {
  getAllPemesanan,
  getPemesananById,
  createPemesanan,
  cancelPemesanan,
} from "../controllers/pemesananController.js";

const router = express.Router();

router.get("/", getAllPemesanan);

router.get("/:id", getPemesananById);

router.post("/", createPemesanan);

router.patch(
  "/:id/cancel",
  cancelPemesanan
);

export default router;