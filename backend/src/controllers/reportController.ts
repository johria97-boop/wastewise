/**
 * reportController.ts — Citizen Report CRUD
 */
import type { Request, Response } from "express";
import { isDatabaseAvailable, query } from "../config/database.js";

const mockReports = [
  { id: "RPT-1042", citizen_name: "Ananya Rao", location: "Sector 62 — Metro Gate 3", issue: "Overflowing Bin", category: "Overflowing Bin", description: "Bin has been overflowing since 7 AM.", priority: "critical", status: "Assigned", assigned_team: "Fleet Team A", reported_at: "2026-08-17", reward_points: 60 },
  { id: "RPT-1041", citizen_name: "Ravi Menon", location: "Old Town Bazaar", issue: "Illegal Dumping", category: "Illegal Dumping", description: "Large illegal dumping pile near market gate.", priority: "high", status: "Under Review", assigned_team: null, reported_at: "2026-08-17", reward_points: 0 },
  { id: "RPT-1039", citizen_name: "Ananya Rao", location: "Green Park Lane 4", issue: "Mixed Waste", category: "Mixed Waste", description: "Mixed waste left by roadside after collection.", priority: "medium", status: "Resolved", assigned_team: "Fleet Team C", reported_at: "2026-08-16", reward_points: 40 },
];

type ReportRow = Record<string, unknown>;

function getString(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value.trim();
  return null;
}

function getNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function normalizePriority(raw: unknown, fallback: string): "low" | "medium" | "high" | "critical" {
  const value = getString(raw) ?? fallback;
  const normalized = value.toLowerCase();
  if (normalized === "critical") return "critical";
  if (normalized === "high") return "high";
  if (normalized === "low") return "low";
  return "medium";
}

function isUuidLike(value: string | null | undefined): boolean {
  return !!value && /^[0-9a-fA-F-]{36}$/.test(value);
}

function extractUploadedFile(req: Request): Express.Multer.File | null {
  const files = (req.files ?? null) as Record<string, unknown> | null;
  if (!files) return null;

  const candidates = [files.photo, files.image];
  for (const candidate of candidates) {
    if (Array.isArray(candidate) && candidate[0]) return candidate[0] as Express.Multer.File;
    if (candidate && typeof candidate === "object") return candidate as Express.Multer.File;
  }
  return null;
}

function normalizeReportRecord(row: ReportRow | null, fallbackId?: string): ReportRow {
  if (!row) {
    return {
      id: fallbackId ?? `RPT-${Date.now().toString().slice(-6)}`,
      citizen_name: "Citizen User",
      location: "Unknown location",
      issue: "Other",
      category: "Other",
      priority: "medium",
      status: "Submitted",
      description: "",
      image_url: null,
      photo_url: null,
      reward_points: 0,
      reported_at: new Date().toISOString(),
      assigned_team: null,
    };
  }

  const issueCategory = getString(row.issue_category) ?? getString(row.category) ?? getString(row.issue) ?? "Other";
  const issueName = getString(row.issue) ?? issueCategory;

  return {
    id: getString(row.id) ?? fallbackId ?? `RPT-${Date.now().toString().slice(-6)}`,
    citizen_id: row.citizen_id ?? null,
    citizen_name: getString(row.citizen_name) ?? "Citizen User",
    location: getString(row.location) ?? "Unknown location",
    issue: issueName,
    category: issueCategory,
    description: getString(row.description) ?? "",
    priority: normalizePriority(row.priority, "medium"),
    status: getString(row.status) ?? "Submitted",
    assigned_team: getString(row.assigned_team) ?? null,
    image_url: getString(row.image_url) ?? getString(row.photo_url) ?? null,
    photo_url: getString(row.photo_url) ?? getString(row.image_url) ?? null,
    latitude: getNumber(row.latitude),
    longitude: getNumber(row.longitude),
    reward_points: Number(row.reward_points ?? 0),
    reported_at: row.reported_at ?? new Date().toISOString(),
    created_at: row.created_at ?? new Date().toISOString(),
    updated_at: row.updated_at ?? new Date().toISOString(),
  };
}

export const reportController = {
  async getAll(_req: Request, res: Response): Promise<void> {
    if (isDatabaseAvailable()) {
      const result = await query(`SELECT * FROM citizen_reports ORDER BY reported_at DESC`);
      if (result) {
       res.json({ data: result.rows.map((row) => normalizeReportRecord(row as ReportRow)), source: "database" });
       return;
      }
    }

    res.json({ data: mockReports.map((report) => normalizeReportRecord(report as ReportRow, report.id)), source: "mock", demo: true });
  },

  async getById(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    if (isDatabaseAvailable()) {
      const result = await query(`SELECT * FROM citizen_reports WHERE id = $1`, [id]);
      if (result?.rows[0]) {
       res.json({ data: normalizeReportRecord(result.rows[0] as ReportRow, id), source: "database" });
       return;
      }
    }

    const report = mockReports.find((r) => r.id === id);
    if (!report) {
      res.status(404).json({ error: "Report not found" });
      return;
    }

    res.json({ data: normalizeReportRecord(report as ReportRow, id), source: "mock", demo: true });
  },

  async getMyReports(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }

    if (isDatabaseAvailable()) {
      const citizenId = isUuidLike(req.user.userId) ? req.user.userId : null;
      const result = await query(
       `SELECT * FROM citizen_reports WHERE citizen_id = $1 OR citizen_name = $2 ORDER BY reported_at DESC`,
       [citizenId, req.user.name],
      );

      if (result) {
       res.json({ data: result.rows.map((row) => normalizeReportRecord(row as ReportRow)), source: "database" });
       return;
      }
    }

    const mine = mockReports.filter((report) => report.citizen_name === req.user?.name);
    res.json({ data: mine.map((report) => normalizeReportRecord(report as ReportRow, report.id)), source: "mock", demo: true });
  },

  async create(req: Request, res: Response): Promise<void> {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const uploaded = extractUploadedFile(req);

    const location = getString(body.location) ?? getString(body.address) ?? "Unknown location";
    const issueCategory = getString(body.category) ?? getString(body.issue) ?? getString(body.type) ?? "Other";
    const description = getString(body.description) ?? "";
    const priority = normalizePriority(body.priority, issueCategory);
    const configuredId = getString(body.id) ?? `RPT-${Date.now().toString().slice(-6)}`;
    const photoUrl = uploaded ? `/uploads/reports/${uploaded.filename}` : getString(body.photo_url) ?? getString(body.image_url) ?? null;
    const citizenId = isUuidLike(req.user?.userId) ? req.user?.userId : null;
    const citizenName = getString(req.user?.name) ?? getString(body.citizen_name) ?? "Citizen User";
    const latitude = getNumber(body.latitude) ?? getNumber(body.lat);
    const longitude = getNumber(body.longitude) ?? getNumber(body.lng);

    const reportSeed: ReportRow = {
      id: configuredId,
      citizen_id: citizenId,
      citizen_name: citizenName,
      location,
      issue: issueCategory,
      issue_category: issueCategory,
      description,
      category: issueCategory,
      priority,
      status: "Submitted",
      image_url: photoUrl,
      photo_url: photoUrl,
      latitude,
      longitude,
      assigned_team: null,
      reward_points: 0,
      reported_at: new Date().toISOString(),
    };

    if (!isDatabaseAvailable()) {
      res.status(201).json({ data: normalizeReportRecord(reportSeed, configuredId), source: "mock", demo: true });
      return;
    }

    const result = await query(
      `INSERT INTO citizen_reports (
       id,
       citizen_id,
       citizen_name,
       location,
       issue,
       issue_category,
       description,
       priority,
       status,
       assigned_team,
       image_url,
       photo_url,
       latitude,
       longitude,
       reported_at,
       reward_points,
       created_at,
       updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Submitted', NULL, $9, $10, $11, $12, NOW(), 0, NOW(), NOW()) RETURNING *`,
      [
       configuredId,
       citizenId,
       citizenName,
       location,
       issueCategory,
       issueCategory,
       description,
       priority,
       photoUrl,
       photoUrl,
       latitude,
       longitude,
      ],
    );

    const created = result?.rows[0] ? normalizeReportRecord(result.rows[0] as ReportRow, configuredId) : normalizeReportRecord(reportSeed, configuredId);
    res.status(201).json({ data: created, source: "database" });
  },

  async update(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    const body = (req.body ?? {}) as Record<string, unknown>;

    if (!isDatabaseAvailable()) {
      res.json({ data: normalizeReportRecord({ id, ...body } as ReportRow, id), demo: true });
      return;
    }

    const updateClauses: string[] = [];
    const params: unknown[] = [];

    if (body.status) {
      updateClauses.push(`status = $${params.length + 1}`);
      params.push(String(body.status));
    }

    if (body.assigned_team !== undefined) {
      updateClauses.push(`assigned_team = $${params.length + 1}`);
      params.push(body.assigned_team ?? null);
    }

    if (body.priority) {
      updateClauses.push(`priority = $${params.length + 1}`);
      params.push(normalizePriority(body.priority, "medium"));
    }

    if (body.category) {
      updateClauses.push(`issue_category = $${params.length + 1}`);
      params.push(String(body.category));
    }

    if (body.description) {
      updateClauses.push(`description = $${params.length + 1}`);
      params.push(String(body.description));
    }

    if (body.location) {
      updateClauses.push(`location = $${params.length + 1}`);
      params.push(String(body.location));
    }

    if (body.issue) {
      updateClauses.push(`issue = $${params.length + 1}`);
      params.push(String(body.issue));
    }

    updateClauses.push(`updated_at = NOW()`);
    params.push(id);

    const result = await query(
      `UPDATE citizen_reports SET ${updateClauses.join(", ")} WHERE id = $${params.length} RETURNING *`,
      params,
    );

    if (!result?.rows[0]) {
      res.status(404).json({ error: "Report not found" });
      return;
    }

    res.json({ data: normalizeReportRecord(result.rows[0] as ReportRow, id) });
  },

  async getAuthorityReports(_req: Request, res: Response): Promise<void> {
    if (isDatabaseAvailable()) {
      const result = await query(`SELECT * FROM citizen_reports ORDER BY reported_at DESC`);
      if (result) {
       res.json({ data: result.rows.map((row) => normalizeReportRecord(row as ReportRow)), source: "database" });
       return;
      }
    }

    res.json({ data: mockReports.map((report) => normalizeReportRecord(report as ReportRow, report.id)), source: "mock", demo: true });
  },

  async updateAuthorityReport(req: Request, res: Response): Promise<void> {
    const { id } = req.params as { id: string };
    const body = (req.body ?? {}) as Record<string, unknown>;
    const status = getString(body.status) ?? "Under Review";
    const assignedTeam = getString(body.assigned_team) ?? null;

    if (!isDatabaseAvailable()) {
      const report = mockReports.find((item) => item.id === id) ?? mockReports[0];
      res.json({ data: { ...report, status, assigned_team: assignedTeam, updated_at: new Date().toISOString() }, demo: true });
      return;
    }

    const result = await query(
      `UPDATE citizen_reports SET status = $1, assigned_team = $2, updated_at = NOW() WHERE id = $3 RETURNING *`,
      [status, assignedTeam, id],
    );

    if (!result?.rows[0]) {
      res.status(404).json({ error: "Report not found" });
      return;
    }

    res.json({ data: normalizeReportRecord(result.rows[0] as ReportRow, id) });
  },
};
