/**
 * binController.ts — Smart Bin CRUD endpoints
 */
import type { Request, Response } from "express";
import { query, isDatabaseAvailable } from "../config/database.js";

// Mock data fallback
const mockBins = [
  { id: "BIN-023", location: "Sector 62 — Metro Gate 3", zone: "North Ward", fill_level: 91, status: "critical", waste_type: "mixed", sensor_status: "online", gsm_status: "online", capacity_kg: 240, coordinates_x: 62, coordinates_y: 28 },
  { id: "BIN-041", location: "Sector 41 — Market Square", zone: "Central Ward", fill_level: 78, status: "high", waste_type: "non-biodegradable", sensor_status: "online", gsm_status: "online", capacity_kg: 240, coordinates_x: 41, coordinates_y: 55 },
  { id: "BIN-017", location: "Sector 17 — Bus Terminal", zone: "Central Ward", fill_level: 72, status: "high", waste_type: "mixed", sensor_status: "online", gsm_status: "online", capacity_kg: 180, coordinates_x: 25, coordinates_y: 40 },
  { id: "BIN-031", location: "Sector 31 — Green Park", zone: "South Ward", fill_level: 54, status: "normal", waste_type: "biodegradable", sensor_status: "online", gsm_status: "online", capacity_kg: 180, coordinates_x: 55, coordinates_y: 74 },
  { id: "BIN-001", location: "Civic Center Plaza", zone: "Central Ward", fill_level: 38, status: "normal", waste_type: "biodegradable", sensor_status: "online", gsm_status: "online", capacity_kg: 240, coordinates_x: 47, coordinates_y: 46 },
  { id: "BIN-004", location: "Municipal Hospital Gate", zone: "North Ward", fill_level: 88, status: "critical", waste_type: "non-biodegradable", sensor_status: "online", gsm_status: "online", capacity_kg: 300, coordinates_x: 33, coordinates_y: 18 },
];

export const binController = {
  async getAll(_req: Request, res: Response): Promise<void> {
    if (isDatabaseAvailable()) {
      const result = await query(`SELECT * FROM smart_bins ORDER BY fill_level DESC`);
      if (result) { res.json({ data: result.rows, source: "database" }); return; }
    }
    res.json({ data: mockBins, source: "mock", demo: true });
  },

  async getById(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    if (isDatabaseAvailable()) {
      const result = await query(`SELECT * FROM smart_bins WHERE id = $1`, [id]);
      if (result?.rows[0]) { res.json({ data: result.rows[0], source: "database" }); return; }
    }
    const bin = mockBins.find((b) => b.id === id);
    if (!bin) { res.status(404).json({ error: "Bin not found" }); return; }
    res.json({ data: bin, source: "mock", demo: true });
  },

  async create(req: Request, res: Response): Promise<void> {
    const b = req.body as Record<string, unknown>;
    if (!isDatabaseAvailable()) { res.status(503).json({ error: "Database unavailable" }); return; }
    const result = await query(
      `INSERT INTO smart_bins (id, location, zone, ward, fill_level, capacity_kg, waste_type, coordinates_x, coordinates_y, installed_at, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW(),NOW(),NOW()) RETURNING *`,
      [b["id"], b["location"], b["zone"], b["ward"], b["fill_level"] ?? 0, b["capacity_kg"] ?? 240, b["waste_type"] ?? "mixed", b["coordinates_x"] ?? 0, b["coordinates_y"] ?? 0],
    );
    res.status(201).json({ data: result?.rows[0] });
  },

  async update(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    if (!isDatabaseAvailable()) { res.status(503).json({ error: "Database unavailable" }); return; }
    const result = await query(
      `UPDATE smart_bins SET fill_level = COALESCE($1, fill_level), status = COALESCE($2, status), updated_at = NOW() WHERE id = $3 RETURNING *`,
      [(req.body as Record<string, unknown>)["fill_level"], (req.body as Record<string, unknown>)["status"], id],
    );
    if (!result?.rows[0]) { res.status(404).json({ error: "Bin not found" }); return; }
    res.json({ data: result.rows[0] });
  },
};
