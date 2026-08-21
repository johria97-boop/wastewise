import { Router } from "express";
import { reportController } from "../controllers/reportController.js";
import { authenticate, optionalAuth } from "../middleware/authMiddleware.js";
import { apiKeyMiddleware } from "../middleware/apiKeyMiddleware.js";
import { reportUpload } from "../middleware/reportUpload.js";

const router = Router();

router.use(apiKeyMiddleware);
router.get("/", optionalAuth, reportController.getAll);
router.get("/my", authenticate, reportController.getMyReports);
router.get("/:id", optionalAuth, reportController.getById);
router.post("/", authenticate, reportUpload.fields([{ name: "photo", maxCount: 1 }, { name: "image", maxCount: 1 }]), reportController.create);
router.put("/:id", authenticate, reportController.update);

export default router;
