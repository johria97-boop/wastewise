/**
 * services/api.ts — Central API service
 *
 * All backend communication goes through this file.
 * Set VITE_API_URL in frontend/.env to point to the backend.
 *
 * When USE_MOCK=true (default when backend is unreachable), all calls
 * resolve with mock data and a DEMO DATA banner should be shown in the UI.
 *
 * API contract mirrors:
 *   GET  /api/bins           GET  /api/bins/:id
 *   GET  /api/reports        POST /api/reports        PUT /api/reports/:id
 *   GET  /api/alerts         GET  /api/fleet          GET  /api/fleet/:id
 *   GET  /api/routes         GET  /api/analytics      GET  /api/predictions
 *   GET  /api/users          GET  /api/users/:id
 *   GET  /api/rewards        POST /api/rewards        GET  /api/system-status
 *   GET  /api/notifications
 */

import * as mock from "@/lib/mock-data";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

export const API_BASE =
  (import.meta.env["VITE_API_URL"] as string | undefined) ?? "http://localhost:5000/api";

/**
 * Flip to false to use the live backend.
 * When the backend is unreachable the request() helper falls back to mock data
 * automatically, so you don't need to toggle this manually.
 */
const USE_MOCK = false;
const LATENCY = 320; // ms — simulates network round-trip for demo
const API_KEY = (import.meta.env["VITE_API_KEY"] as string | undefined) ?? "wastewise-demo-key";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function delay<T>(data: T, ms = LATENCY): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

function buildHeaders(init?: RequestInit): HeadersInit {
  const headers = new Headers(init?.headers ?? {});
  if (!headers.has("Content-Type") && !(init?.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (API_KEY) {
    headers.set("X-API-Key", API_KEY);
  }

  const token = window.localStorage.getItem("wastewise.token");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return headers;
}

async function request<T>(path: string, fallback: T, init?: RequestInit): Promise<T> {
  if (USE_MOCK) return delay(fallback);

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: buildHeaders(init),
    });
    if (!res.ok) throw new Error(`${init?.method ?? "GET"} ${path} → ${res.status}`);
    return (await res.json()) as T;
  } catch (err) {
    console.warn(`[API] Falling back to mock data for ${path}:`, err);
    return delay(fallback);
  }
}

// ---------------------------------------------------------------------------
// API surface
// ---------------------------------------------------------------------------

export const api = {
  // Bins
  getBins: () => request("/bins", mock.bins),
  getBin: (id: string) => request(`/bins/${id}`, mock.bins.find((b) => b.id === id) ?? null),

  // Reports
  getReports: () => request("/reports", mock.reports),
  createReport: (payload: Partial<mock.CitizenReport>) =>
    request<mock.CitizenReport>(
      "/reports",
      {
        id: `RPT-${1043 + Math.floor(Math.random() * 40)}`,
        citizen: payload.citizen ?? "Ananya Rao",
        location: payload.location ?? "Unknown location",
        issue: payload.issue ?? "Other",
        priority: payload.priority ?? "medium",
        status: "Submitted",
        team: "—",
        date: new Date().toISOString().slice(0, 10),
        reward: 0,
      },
      { method: "POST", body: JSON.stringify(payload) },
    ),
  updateReport: (id: string, patch: Partial<mock.CitizenReport>) =>
    request(`/reports/${id}`, { id, ...patch }, { method: "PUT", body: JSON.stringify(patch) }),

  // Alerts / Notifications
  getAlerts: () => request("/alerts", mock.notifications),
  getNotifications: () => request("/notifications", mock.notifications),

  // Fleet
  getFleet: () => request("/fleet", mock.vehicles),
  getVehicle: (id: string) =>
    request(`/fleet/${id}`, mock.vehicles.find((v) => v.id === id) ?? null),

  // Routes / Tasks
  getRoutes: () => request("/routes", mock.fleetTasks),

  // Predictions (AI)
  getPredictions: () => request("/predictions", mock.fillForecast),

  // System
  getSystemStatus: () => request("/system-status", mock.systemStatus),

  // Analytics
  getAnalytics: () =>
    request("/analytics", {
      fillTrend: mock.fillTrend,
      wasteGeneration: mock.wasteGeneration,
      wasteComposition: mock.wasteComposition,
      collectionEfficiency: mock.collectionEfficiency,
      citizenParticipation: mock.citizenParticipation,
      fleetDistance: mock.fleetDistance,
      cityStats: mock.cityStats,
    }),

  // Rewards
  getRewards: () =>
    request("/rewards", {
      totalPoints: 340,
      level: "Eco Champion",
      nextLevel: "Eco Warrior",
      pointsToNext: 160,
    }),
};

export type Analytics = Awaited<ReturnType<typeof api.getAnalytics>>;
