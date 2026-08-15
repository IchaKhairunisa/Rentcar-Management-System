import express from "express";

import {
  checkSetup,
  register,
  verifyEmail,
  resendOtp,
  login,
} from "../controllers/authController.js";

const router = express.Router();

router.get("/setup-status", checkSetup);

router.post("/register", register);
router.post("/verify-email", verifyEmail);
router.post("/resend-otp", resendOtp);
router.post("/login", login);

export default router;