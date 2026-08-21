/**
 * fleetController.ts — Vehicle & Fleet management
 */
import type { Request, Response } from "express";
import { query, isDatabaseAvailable } from "../config/database.js";

const mockVehicles = [
  { id: "VEH-07", driver_name: "R. Kapoor", current_load_percent: 62, location: "Sector 45 Junction", status: "on-route", assigned_route: "RT-12" },
  { id: "VEH-03", driver_name: "M. Fernandes", current_load_percent: 88, location: "Riverside Depot", status: "returning", assigned_route: "RT-08" },
  { id: "VEH-11", driver_name: "S. Bhatt", current_load_percent: 24, location: "Central Depot", status: "idle", assigned_route: null },
  { id: "VEH-05", driver_name: "K. Nair", current_load_percent: 0, location: "Workshop Bay 2", status: "maintenance", assigned_route: null },
];

export const fleetController = {
  async getAll(_req: Request, res: Response): Promise<void> {
    if (isDatabaseAvailable()) {
      const result = await query(`SELECT v.*, u.name as driver_name FROM vehicles v LEFT JOIN users u ON v.driver_id = u.id ORDER BY v.status`);
      if (result) { res.json({ data: result.rows, source: "database" }); return; }
    }
    res.json({ data: mockVehicles, source: "mock", demo: true });
  },

  async getById(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    if (isDatabaseAvailable()) {
      const result = await query(`SELECT * FROM vehicles WHERE id = $1`, [id]);
      if (result?.rows[0]) { res.json({ data: result.rows[0], source: "database" }); return; }
    }
    const v = mockVehicles.find((v) => v.id === id);
    if (!v) { res.status(404).json({ error: "Vehicle not found" }); return; }
    res.json({ data: v, source: "mock", demo: true });
  },

  async updateStatus(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    const { status } = req.body as { status?: string };
    if (!isDatabaseAvailable()) { res.json({ data: { id, status }, demo: true }); return; }
    const result = await query(
      `UPDATE vehicles SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, id],
    );
    if (!result?.rows[0]) { res.status(404).json({ error: "Vehicle not found" }); return; }
    res.json({ data: result.rows[0] });
  },
};
