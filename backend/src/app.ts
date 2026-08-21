/**
 * app.ts — Express application factory
 */
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/environment.js";
import { errorMiddleware, notFoundMiddleware } from "./middleware/errorMiddleware.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import authorityRoutes from "./routes/authorityRoutes.js";
import binRoutes from "./routes/binRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import fleetRoutes from "./routes/fleetRoutes.js";
import routeRoutes from "./routes/routeRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import predictionRoutes from "./routes/predictionRoutes.js";
import rewardRoutes from "./routes/rewardRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

export function createApp(): express.Application {
  const app = express();

  // -------------------------------------------------------------------------
  // Security & parsing
  // -------------------------------------------------------------------------
  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-API-Key"],
    }),
  );
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  // -------------------------------------------------------------------------
  // Request logging (dev only)
  // -------------------------------------------------------------------------
  if (env.NODE_ENV === "development") {
    app.use((req, _res, next) => {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
      next();
    });
  }

  // -------------------------------------------------------------------------
  // Health check
  // -------------------------------------------------------------------------
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString(), version: "1.0.0" });
  });

  // -------------------------------------------------------------------------
  // API Routes
  // -------------------------------------------------------------------------
  app.use("/api/auth", authRoutes);
  app.use("/api/authority", authorityRoutes);
  app.use("/api/bins", binRoutes);
  app.use("/api/reports", reportRoutes);
  app.use("/api/fleet", fleetRoutes);
  app.use("/api/routes", routeRoutes);
  app.use("/api/analytics", analyticsRoutes);
  app.use("/api/predictions", predictionRoutes);
  app.use("/api/rewards", rewardRoutes);
  app.use("/api/notifications", notificationRoutes);

  // Root info
  app.get("/api", (_req, res) => {
    res.json({
      name: "WasteWise API",
      version: "1.0.0",
      endpoints: ["/api/auth", "/api/bins", "/api/reports", "/api/fleet", "/api/routes", "/api/analytics", "/api/predictions", "/api/rewards", "/api/notifications"],
    });
  });

  // -------------------------------------------------------------------------
  // Error handling (must be last)
  // -------------------------------------------------------------------------
  app.use(notFoundMiddleware);
  app.use(errorMiddleware);

  return app;
}
