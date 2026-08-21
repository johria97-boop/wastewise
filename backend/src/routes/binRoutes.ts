import { Router } from "express";
import { binController } from "../controllers/binController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

// GET /api/bins
router.get("/", binController.getAll);

// GET /api/bins/:id
router.get("/:id", binController.getById);

// POST /api/bins (admin only)
router.post("/", authenticate, requireRole("admin"), binController.create);

// PUT /api/bins/:id
router.put("/:id", authenticate, requireRole("admin", "authority"), binController.update);

export default router;
