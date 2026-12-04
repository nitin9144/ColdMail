import { Router } from "express";
import rateLimit from "express-rate-limit";
import { login, logout, me } from "../controllers/auth.controller.js";
import { protect } from "../middleware/protect.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many login attempts" },
});

router.post("/login", loginLimiter, login);
router.get("/me", protect, me);
router.get("/logout", protect, logout);

export default router;
