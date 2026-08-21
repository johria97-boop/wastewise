/**
 * routeController.ts — Fleet route management and optimization
 */
import type { Request, Response } from "express";
import { query, isDatabaseAvailable } from "../config/database.js";
import { optimizeRoute } from "../services/routeService.js";

const mockTasks = [
  { id: "TSK-311", bin_id: "BIN-023", fill_level: 91, priority: "critical", location: "Sector 62 — Metro Gate 3", status: "pending", estimated_arrival: "12 min", coordinates_x: 62, coordinates_y: 28 },
  { id: "TSK-312", bin_id: "BIN-004", fill_level: 88, priority: "critical", location: "Municipal Hospital Gate", status: "pending", estimated_arrival: "24 min", coordinates_x: 33, coordinates_y: 18 },
  { id: "TSK-313", bin_id: "BIN-041", fill_level: 78, priority: "high", location: "Sector 41 — Market Square", status: "pending", estimated_arrival: "38 min", coordinates_x: 41, coordinates_y: 55 },
  { id: "TSK-314", bin_id: "BIN-017", fill_level: 72, priority: "high", location: "Sector 17 — Bus Terminal", status: "pending", estimated_arrival: "51 min", coordinates_x: 25, coordinates_y: 40 },
  { id: "TSK-315", bin_id: "BIN-031", fill_level: 54, priority: "medium", location: "Sector 31 — Green Park", status: "pending", estimated_arrival: "1 hr 06 min", coordinates_x: 55, coordinates_y: 74 },
];

export const routeController = {
  async getAll(_req: Request, res: Response): Promise<void> {
    if (isDatabaseAvailable()) {
      const result = await query(`SELECT * FROM fleet_tasks ORDER BY priority, fill_level DESC`);
      if (result) { res.json({ data: result.rows, source: "database" }); return; }
    }
    res.json({ data: mockTasks, source: "mock", demo: true });
  },

  async optimize(req: Request, res: Response): Promise<void> {
    const { taskIds, depot } = req.body as { taskIds?: string[]; depot?: { x: number; y: number } };
    const depotPos = depot ?? { x: 50, y: 50 };

    let tasks = mockTasks;
    if (isDatabaseAvailable() && taskIds?.length) {
      const result = await query(
        `SELECT ft.*, sb.coordinates_x, sb.coordinates_y FROM fleet_tasks ft
         JOIN smart_bins sb ON ft.bin_id = sb.id WHERE ft.id = ANY($1)`,
        [taskIds],
      );
      if (result?.rows.length) tasks = result.rows as typeof mockTasks;
    }

    const optimized = optimizeRoute(
      tasks.map((t) => ({
        id: t.id,
        binId: t.bin_id,
        fill: t.fill_level,
        priority: t.priority as "critical" | "high" | "medium" | "low",
        location: t.location,
        x: t.coordinates_x ?? 50,
        y: t.coordinates_y ?? 50,
      })),
      depotPos,
    );

    res.json({ data: optimized, demo: !isDatabaseAvailable() });
  },

  async updateTaskStatus(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    const { status } = req.body as { status?: string };
    if (!isDatabaseAvailable()) { res.json({ data: { id, status }, demo: true }); return; }
    const result = await query(
      `UPDATE fleet_tasks SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, id],
    );
    if (!result?.rows[0]) { res.status(404).json({ error: "Task not found" }); return; }
    res.json({ data: result.rows[0] });
  },
};
