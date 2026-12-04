import { Router } from "express";
import rateLimit from "express-rate-limit";
import { protect } from "../middleware/protect.js";
import { simpleChat } from "../controllers/chat.controller.js";

const router = Router();

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many chat requests" },
});

router.use(protect);
router.post("/", chatLimiter, simpleChat);

export default router;
