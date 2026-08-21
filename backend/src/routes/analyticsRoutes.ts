import { Router } from "express";
import { analyticsController } from "../controllers/analyticsController.js";

const router = Router();

// GET /api/analytics — full analytics dataset
router.get("/", analyticsController.getAll);

// GET /api/analytics/system-status — service health
router.get("/system-status", analyticsController.getSystemStatus);

export default router;
