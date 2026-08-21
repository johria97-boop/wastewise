/**
 * predictionController.ts — AI fill level predictions
 */
import type { Request, Response } from "express";
import { query, isDatabaseAvailable } from "../config/database.js";
import { aiService } from "../services/aiService.js";

const mockForecast = [
  { time: "Now", actual: 68, predicted: 68 },
  { time: "+30m", actual: null, predicted: 72 },
  { time: "+1h", actual: null, predicted: 75 },
  { time: "+2h", actual: null, predicted: 78 },
  { time: "+3h", actual: null, predicted: 80 },
  { time: "+4h", actual: null, predicted: 87 },
];

export const predictionController = {
  async getAll(_req: Request, res: Response): Promise<void> {
    if (isDatabaseAvailable()) {
      const result = await query(`SELECT * FROM predictions ORDER BY created_at DESC LIMIT 50`);
      if (result) { res.json({ data: result.rows, source: "database" }); return; }
    }
    res.json({ data: mockForecast, source: "mock", demo: true });
  },

  async predictBin(req: Request, res: Response): Promise<void> {
    const { binId } = req.params as { binId: string };

    let readings: number[] = [];
    if (isDatabaseAvailable()) {
      const result = await query(
        `SELECT fill_level FROM sensor_readings WHERE bin_id = $1 ORDER BY received_at DESC LIMIT 24`,
        [binId],
      );
      if (result?.rows.length) readings = result.rows.map((r) => r["fill_level"] as number);
    }

    const prediction = await aiService.predictFill(binId, readings.length ? readings : [45, 52, 60, 68]);
    res.json({ data: prediction, demo: readings.length === 0 });
  },
};
