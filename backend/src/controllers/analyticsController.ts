/**
 * analyticsController.ts — Analytics data endpoints
 */
import type { Request, Response } from "express";
import { query, isDatabaseAvailable } from "../config/database.js";

const mockAnalytics = {
  fillTrend: [
    { time: "06:00", bin023: 24, bin041: 18, average: 21 },
    { time: "08:00", bin023: 41, bin041: 30, average: 33 },
    { time: "10:00", bin023: 58, bin041: 44, average: 45 },
    { time: "12:00", bin023: 68, bin041: 55, average: 52 },
    { time: "14:00", bin023: 79, bin041: 63, average: 60 },
    { time: "16:00", bin023: 91, bin041: 78, average: 68 },
  ],
  wasteGeneration: [
    { day: "Mon", biodegradable: 820, nonBiodegradable: 610 },
    { day: "Tue", biodegradable: 910, nonBiodegradable: 640 },
    { day: "Wed", biodegradable: 760, nonBiodegradable: 705 },
    { day: "Thu", biodegradable: 980, nonBiodegradable: 590 },
    { day: "Fri", biodegradable: 1120, nonBiodegradable: 780 },
    { day: "Sat", biodegradable: 1240, nonBiodegradable: 860 },
    { day: "Sun", biodegradable: 940, nonBiodegradable: 520 },
  ],
  wasteComposition: [
    { name: "Biodegradable", value: 52 },
    { name: "Recyclable", value: 26 },
    { name: "Non-Biodegradable", value: 15 },
    { name: "Hazardous", value: 7 },
  ],
  collectionEfficiency: [
    { week: "W1", efficiency: 71, overflow: 9 },
    { week: "W2", efficiency: 76, overflow: 7 },
    { week: "W3", efficiency: 82, overflow: 5 },
    { week: "W4", efficiency: 87, overflow: 3 },
    { week: "W5", efficiency: 91, overflow: 2 },
  ],
  cityStats: {
    totalBins: 128,
    criticalBins: 7,
    pendingReports: 14,
    activeTasks: 23,
    activeFleet: 14,
    recyclingRate: 63,
    collectionEfficiency: 91,
    citizenParticipation: 8420,
  },
};

export const analyticsController = {
  async getAll(_req: Request, res: Response): Promise<void> {
    if (isDatabaseAvailable()) {
      // Aggregate from DB — simplified query for demonstration
      const statsResult = await query(`
        SELECT 
          COUNT(*) FILTER (WHERE fill_level >= 85) as critical_bins,
          COUNT(*) as total_bins,
          AVG(fill_level) as avg_fill
        FROM smart_bins
      `);
      if (statsResult) {
        res.json({ data: { ...mockAnalytics, dbStats: statsResult.rows[0] }, source: "database" });
        return;
      }
    }
    res.json({ data: mockAnalytics, source: "mock", demo: true });
  },

  async getSystemStatus(_req: Request, res: Response): Promise<void> {
    const { aiService } = await import("../services/aiService.js");
    const { isMqttAvailable } = await import("../config/mqtt.js");
    const { gsmService } = await import("../services/gsmService.js");

    const aiHealthy = await aiService.isHealthy();

    const status = [
      { name: "Node.js / Express", detail: "REST API server", status: "online" as const },
      { name: "PostgreSQL", detail: isDatabaseAvailable() ? "connected" : "unavailable — mock mode", status: isDatabaseAvailable() ? "online" as const : "offline" as const },
      { name: "MQTT / Mosquitto", detail: isMqttAvailable() ? "broker connected" : "unavailable", status: isMqttAvailable() ? "online" as const : "offline" as const },
      { name: "AI Engine", detail: aiHealthy ? "Python service running" : "unavailable — mock mode", status: aiHealthy ? "online" as const : "offline" as const },
      { name: "GSM Module", detail: gsmService.isEnabled() ? "SMS gateway ready" : "dev/mock mode", status: gsmService.isEnabled() ? "online" as const : "warning" as const },
    ];

    res.json({ data: status });
  },
};
