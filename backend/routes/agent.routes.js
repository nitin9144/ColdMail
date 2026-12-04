import { Router } from "express";
import { protect } from "../middleware/protect.js";
import {
  createAgent,
  deleteAgent,
  getAllAgents,
} from "../controllers/agent.controller.js";

const router = Router();

router.use(protect);
router.post("/", createAgent);
router.get("/all", getAllAgents);
router.delete("/:id", deleteAgent);

export default router;
