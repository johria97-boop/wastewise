import { Router } from "express";
import { reportController } from "../controllers/reportController.js";
import { authenticate } from "../middleware/authMiddleware.js";
import { apiKeyMiddleware } from "../middleware/apiKeyMiddleware.js";
import { requireRole } from "../middleware/roleMiddleware.js";

const router = Router();

router.use(apiKeyMiddleware);
router.get("/reports", authenticate, requireRole("authority", "admin"), reportController.getAuthorityReports);
router.put("/reports/:id", authenticate, requireRole("authority", "admin"), reportController.updateAuthorityReport);

export default router;
