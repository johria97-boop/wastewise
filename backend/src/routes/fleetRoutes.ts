import { Router } from "express";
import { fleetController } from "../controllers/fleetController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

router.get("/", authenticate, requireRole("fleet", "authority", "admin"), fleetController.getAll);
router.get("/:id", authenticate, requireRole("fleet", "authority", "admin"), fleetController.getById);
router.put("/:id/status", authenticate, requireRole("fleet", "admin"), fleetController.updateStatus);

export default router;
