import express from "express";

import {
  getAllMobil,
  getMobilById,
  createMobil,
  updateMobil,
  deleteMobil,
} from "../controllers/mobilController.js";

const router = express.Router();

router.get("/", getAllMobil);
router.get("/:id", getMobilById);
router.post("/", createMobil);
router.put("/:id", updateMobil);
router.delete("/:id", deleteMobil);

export default router;