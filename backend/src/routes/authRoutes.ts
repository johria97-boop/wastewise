import { Router } from "express";
import { authController } from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = Router();

// POST /api/auth/login
router.post("/login", authController.login);

// POST /api/auth/logout
router.post("/logout", authenticate, authController.logout);

// GET /api/auth/me
router.get("/me", authenticate, authController.me);

// GET /api/auth/google -> redirect to Google OAuth consent
router.get("/google", authController.googleRedirect);
// GET /api/auth/google/callback -> OAuth callback handler
router.get("/google/callback", authController.googleCallback);

export default router;
