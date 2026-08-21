import { Router } from "express";
import { rewardController } from "../controllers/rewardController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

router.get("/me", authenticate, rewardController.getMyRewards);
router.post("/award", authenticate, requireRole("admin", "authority"), rewardController.awardPoints);

export default router;
