import { Router } from "express";
import { routeController } from "../controllers/routeController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

router.get("/", authenticate, requireRole("fleet", "authority", "admin"), routeController.getAll);
router.post("/optimize", authenticate, requireRole("fleet", "authority", "admin"), routeController.optimize);
router.put("/:id/status", authenticate, requireRole("fleet", "admin"), routeController.updateTaskStatus);

export default router;
