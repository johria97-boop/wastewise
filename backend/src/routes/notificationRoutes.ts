/**
 * notificationRoutes.ts — Notification endpoints
 */
import { Router } from "express";
import { query, isDatabaseAvailable } from "../config/database.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = Router();

const mockNotifications = [
  { id: "NTF-901", type: "GSM Alert", title: "BIN-023 critical — SMS dispatched", body: "ESP32 → GSM module → SMS delivered to North Ward control room at 16:41.", time: "2 min ago", severity: "critical", read: false },
  { id: "NTF-900", type: "Prediction Alert", title: "Overflow predicted for BIN-004", body: "Fill prediction model expects 100% capacity within 1 hour 10 minutes.", time: "9 min ago", severity: "critical", read: false },
  { id: "NTF-898", type: "Citizen Report", title: "New report RPT-1042", body: "Overflowing bin reported at Sector 62 — Metro Gate 3 with photo evidence.", time: "21 min ago", severity: "warning", read: false },
  { id: "NTF-895", type: "Collection Assignment", title: "VEH-07 assigned route RT-12", body: "Optimized route covering 4 priority bins — 14.2 km, ETA 58 minutes.", time: "40 min ago", severity: "info", read: true },
  { id: "NTF-890", type: "System Alert", title: "Sensor offline: BIN-055", body: "Ultrasonic sensor stopped publishing to MQTT topic city/bins/055/fill.", time: "1 hr ago", severity: "warning", read: true },
];

// GET /api/notifications
router.get("/", authenticate, async (req, res) => {
  if (isDatabaseAvailable()) {
    const result = await query(
      `SELECT * FROM notifications WHERE target_role = $1 OR target_role IS NULL ORDER BY created_at DESC LIMIT 50`,
      [req.user?.role],
    );
    if (result) { res.json({ data: result.rows, source: "database" }); return; }
  }
  res.json({ data: mockNotifications, source: "mock", demo: true });
});

// PUT /api/notifications/:id/read
router.put("/:id/read", authenticate, async (req, res) => {
  const { id } = req.params as { id: string };
  if (isDatabaseAvailable()) {
    await query(`UPDATE notifications SET read = true WHERE id = $1`, [id]);
  }
  res.json({ success: true, demo: !isDatabaseAvailable() });
});

export default router;
