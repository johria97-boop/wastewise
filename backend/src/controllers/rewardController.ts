/**
 * rewardController.ts — Citizen rewards
 */
import type { Request, Response } from "express";
import { query, isDatabaseAvailable } from "../config/database.js";

const mockRewards = {
  totalPoints: 340,
  level: "Eco Champion",
  nextLevel: "Eco Warrior",
  pointsToNext: 160,
  history: [
    { id: "RWD-1", reason: "Report resolved — RPT-1039", points: 40, date: "2026-08-16" },
    { id: "RWD-2", reason: "Report resolved — RPT-1031", points: 35, date: "2026-08-15" },
    { id: "RWD-3", reason: "Report resolved — RPT-1042", points: 60, date: "2026-08-17" },
  ],
};

export const rewardController = {
  async getMyRewards(req: Request, res: Response): Promise<void> {
    const userId = req.user?.userId;
    if (isDatabaseAvailable() && userId) {
      const result = await query(
        `SELECT COALESCE(SUM(points), 0) as total_points FROM rewards WHERE user_id = $1`,
        [userId],
      );
      const history = await query(
        `SELECT * FROM rewards WHERE user_id = $1 ORDER BY awarded_at DESC LIMIT 20`,
        [userId],
      );
      if (result) {
        res.json({ data: { totalPoints: result.rows[0]?.total_points ?? 0, history: history?.rows ?? [] }, source: "database" });
        return;
      }
    }
    res.json({ data: mockRewards, source: "mock", demo: true });
  },

  async awardPoints(req: Request, res: Response): Promise<void> {
    const { userId, points, reason, reportId } = req.body as { userId: string; points: number; reason: string; reportId?: string };
    if (!isDatabaseAvailable()) { res.json({ data: { userId, points, reason }, demo: true }); return; }
    const result = await query(
      `INSERT INTO rewards (user_id, report_id, points, reason, awarded_at) VALUES ($1,$2,$3,$4,NOW()) RETURNING *`,
      [userId, reportId ?? null, points, reason],
    );
    res.status(201).json({ data: result?.rows[0] });
  },
};
