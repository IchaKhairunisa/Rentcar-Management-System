import express from "express";

import {
  getAllPelanggan,
  getPelangganById,
  createPelanggan,
  updatePelanggan,
  deletePelanggan,
} from "../controllers/pelangganController.js";

const router = express.Router();

router.get("/", getAllPelanggan);
router.get("/:id", getPelangganById);

router.post("/", createPelanggan);

router.put("/:id", updatePelanggan);

router.delete("/:id", deletePelanggan);

export default router;