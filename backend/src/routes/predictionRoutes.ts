import { Router } from "express";
import { predictionController } from "../controllers/predictionController.js";

const router = Router();

router.get("/", predictionController.getAll);
router.get("/:binId", predictionController.predictBin);

export default router;
