import { Router, type IRouter } from "express";
import rateLimit from "express-rate-limit";
import {
  register,
  login,
  logout,
  getCurrentUser,
  verifyEmail,
  resendVerificationCode,
  forgotPassword,
  changePassword,
  updateName,
  updateEmail,
  updateAccountPassword,
  updateGuidedTourPreference,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";

const router: IRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

const otpLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

router.post("/register", authLimiter, register);
router.post("/verify-email", otpLimiter, verifyEmail);
router.post("/resend-verification", otpLimiter, resendVerificationCode);
router.post("/login", authLimiter, login);
router.post("/forgot-password", otpLimiter, forgotPassword);
router.post("/reset-password", otpLimiter, changePassword);
router.post("/logout", logout);
router.get("/me", requireAuth, getCurrentUser);

export default router;

router.patch("/settings/name", requireAuth, updateName);
router.patch("/settings/email", requireAuth, updateEmail);
router.patch("/settings/password", requireAuth, updateAccountPassword);

router.patch("/settings/guided-tour", requireAuth, updateGuidedTourPreference);
