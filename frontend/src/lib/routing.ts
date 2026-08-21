/**
 * Route optimization used by the fleet workspace.
 *
 * Mirrors the priority-weighted nearest-neighbour solver that runs in the
 * Node.js/Express service (`POST /api/routes/optimize`): stops are scored by
 * travel cost against a priority + fill weight, so a critical bin can pull the
 * vehicle across the ward while a low-priority bin waits for a cheap detour.
 */

import type { FleetTask, SmartBin } from "./mock-data";

export const KM_PER_UNIT = 0.16; // digital-twin grid unit -> kilometres
const AVG_SPEED_KMH = 22;
const SERVICE_MINUTES = 6;

export type RouteStop = {
  seq: number;
  taskId: string;
  binId: string;
  location: string;
  priority: FleetTask["priority"];
  status: FleetTask["status"];
  fill: number;
  x: number;
  y: number;
  legKm: number;
  cumulativeKm: number;
  etaMinutes: number;
};

export type OptimizedRoute = {
  stops: RouteStop[];
  points: { x: number; y: number }[];
  totalKm: number;
  totalMinutes: number;
  fixedKm: number;
};

const priorityWeight: Record<FleetTask["priority"], number> = {
  critical: 0.25,
  high: 0.55,
  medium: 0.85,
  low: 1.15,
};

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);

export function optimizeRoute(
  tasks: FleetTask[],
  bins: SmartBin[],
  depot: { x: number; y: number },
): OptimizedRoute {
  const pending = tasks
    .filter((t) => t.status !== "collected")
    .map((t) => {
      const bin = bins.find((b) => b.id === t.binId);
      return bin ? { task: t, x: bin.x, y: bin.y } : null;
    })
    .filter((v): v is { task: FleetTask; x: number; y: number } => v !== null);

  const remaining = [...pending];
  const stops: RouteStop[] = [];
  let cursor = { x: depot.x, y: depot.y };
  let cumulativeKm = 0;
  let minutes = 0;

  while (remaining.length) {
    let bestIndex = 0;
    let bestScore = Infinity;
    remaining.forEach((candidate, i) => {
      const travel = dist(cursor, candidate);
      const fillBonus = 1 - candidate.task.fill / 400;
      const score = travel * priorityWeight[candidate.task.priority] * fillBonus;
      if (score < bestScore) {
        bestScore = score;
        bestIndex = i;
      }
    });

    const [next] = remaining.splice(bestIndex, 1);
    if (!next) break;
    const legKm = dist(cursor, next) * KM_PER_UNIT;
    cumulativeKm += legKm;
    minutes += (legKm / AVG_SPEED_KMH) * 60 + SERVICE_MINUTES;
    stops.push({
      seq: stops.length + 1,
      taskId: next.task.id,
      binId: next.task.binId,
      location: next.task.location,
      priority: next.task.priority,
      status: next.task.status,
      fill: next.task.fill,
      x: next.x,
      y: next.y,
      legKm,
      cumulativeKm,
      etaMinutes: Math.round(minutes),
    });
    cursor = { x: next.x, y: next.y };
  }

  // unoptimised baseline: visit stops in raw task order
  let fixedKm = 0;
  let fixedCursor = { x: depot.x, y: depot.y };
  pending.forEach((p) => {
    fixedKm += dist(fixedCursor, p) * KM_PER_UNIT;
    fixedCursor = { x: p.x, y: p.y };
  });

  return {
    stops,
    points: [{ x: depot.x, y: depot.y }, ...stops.map((s) => ({ x: s.x, y: s.y }))],
    totalKm: cumulativeKm,
    totalMinutes: Math.round(minutes),
    fixedKm,
  };
}

export function formatMinutes(total: number) {
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h} hr ${String(m).padStart(2, "0")} min` : `${h} hr`;
}

/** Position (in 0-100 grid space) of a vehicle `t` (0-1) along a polyline. */
export function pointAlong(points: { x: number; y: number }[], t: number) {
  if (points.length < 2) return points[0] ?? { x: 0, y: 0, angle: 0 };
  const segments = points.slice(1).map((p, i) => ({
    from: points[i]!,
    to: p,
    len: dist(points[i]!, p),
  }));
  const total = segments.reduce((s, seg) => s + seg.len, 0) || 1;
  let travelled = Math.min(Math.max(t, 0), 1) * total;
  for (const seg of segments) {
    if (travelled <= seg.len || seg === segments[segments.length - 1]) {
      const k = seg.len === 0 ? 0 : travelled / seg.len;
      return {
        x: seg.from.x + (seg.to.x - seg.from.x) * k,
        y: seg.from.y + (seg.to.y - seg.from.y) * k,
        angle: (Math.atan2(seg.to.y - seg.from.y, seg.to.x - seg.from.x) * 180) / Math.PI,
      };
    }
    travelled -= seg.len;
  }
  const last = points[points.length - 1]!;
  return { x: last.x, y: last.y, angle: 0 };
}
