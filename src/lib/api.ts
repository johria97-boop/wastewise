/**
 * API service layer.
 *
 * Every screen reads through these functions instead of calling fetch inline.
 * Today they resolve mock data; pointing API_BASE at the Node.js + Express
 * service (backed by PostgreSQL) and flipping USE_MOCK is the only change
 * required to go live.
 *
 *   GET  /api/bins           GET  /api/bins/:id
 *   GET  /api/reports        POST /api/reports        PUT /api/reports/:id
 *   GET  /api/alerts         GET  /api/fleet          GET  /api/fleet/:id
 *   GET  /api/routes         GET  /api/analytics      GET  /api/predictions
 *   GET  /api/users          GET  /api/users/:id
 *   GET  /api/rewards        POST /api/rewards        GET  /api/system-status
 */
import * as mock from "./mock-data";

export const API_BASE = "/api";
const USE_MOCK = true;
const LATENCY = 320;

function delay<T>(data: T, ms = LATENCY): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), ms));
}

async function request<T>(path: string, fallback: T, init?: RequestInit): Promise<T> {
  if (USE_MOCK) return delay(fallback);
  const res = await fetch(`${API_BASE}${path}`, init);
  if (!res.ok) throw new Error(`${init?.method ?? "GET"} ${path} failed (${res.status})`);
  return (await res.json()) as T;
}

export const api = {
  getBins: () => request("/bins", mock.bins),
  getBin: (id: string) => request(`/bins/${id}`, mock.bins.find((b) => b.id === id) ?? null),
  getReports: () => request("/reports", mock.reports),
  createReport: (payload: Partial<mock.CitizenReport>) =>
    request<mock.CitizenReport>("/reports", {
      id: `RPT-${1043 + Math.floor(Math.random() * 40)}`,
      citizen: payload.citizen ?? "Ananya Rao",
      location: payload.location ?? "Unknown location",
      issue: payload.issue ?? "Other",
      priority: payload.priority ?? "medium",
      status: "Submitted",
      team: "—",
      date: new Date().toISOString().slice(0, 10),
      reward: 0,
    }, { method: "POST", body: JSON.stringify(payload) }),
  updateReport: (id: string, patch: Partial<mock.CitizenReport>) =>
    request(`/reports/${id}`, { id, ...patch }, { method: "PUT", body: JSON.stringify(patch) }),
  getAlerts: () => request("/alerts", mock.notifications),
  getFleet: () => request("/fleet", mock.vehicles),
  getVehicle: (id: string) => request(`/fleet/${id}`, mock.vehicles.find((v) => v.id === id) ?? null),
  getRoutes: () => request("/routes", mock.fleetTasks),
  getPredictions: () => request("/predictions", mock.fillForecast),
  getSystemStatus: () => request("/system-status", mock.systemStatus),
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
};

export type Analytics = Awaited<ReturnType<typeof api.getAnalytics>>;
