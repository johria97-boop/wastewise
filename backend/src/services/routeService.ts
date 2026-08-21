/**
 * routeService.ts — Route optimization service (backend)
 *
 * Priority-weighted nearest-neighbour solver.
 * Mirrors the algorithm in frontend/src/lib/routing.ts so the backend
 * can provide optimised routes via POST /api/routes/optimize.
 */

export const KM_PER_UNIT = 0.16;
const AVG_SPEED_KMH = 22;
const SERVICE_MINUTES = 6;

export interface RouteStop {
  seq: number;
  taskId: string;
  binId: string;
  location: string;
  priority: "critical" | "high" | "medium" | "low";
  fill: number;
  x: number;
  y: number;
  legKm: number;
  cumulativeKm: number;
  etaMinutes: number;
}

export interface OptimizedRoute {
  stops: RouteStop[];
  totalKm: number;
  totalMinutes: number;
  fixedKm: number;
}

interface TaskInput {
  id: string;
  binId: string;
  fill: number;
  priority: "critical" | "high" | "medium" | "low";
  location: string;
  x: number;
  y: number;
}

const priorityWeight: Record<string, number> = {
  critical: 0.25,
  high: 0.55,
  medium: 0.85,
  low: 1.15,
};

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);

export function optimizeRoute(
  tasks: TaskInput[],
  depot: { x: number; y: number },
): OptimizedRoute {
  const pending = tasks.filter((t) => t.x !== undefined && t.y !== undefined);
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
      const fillBonus = 1 - candidate.fill / 400;
      const score = travel * (priorityWeight[candidate.priority] ?? 1) * fillBonus;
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
      taskId: next.id,
      binId: next.binId,
      location: next.location,
      priority: next.priority,
      fill: next.fill,
      x: next.x,
      y: next.y,
      legKm,
      cumulativeKm,
      etaMinutes: Math.round(minutes),
    });
    cursor = { x: next.x, y: next.y };
  }

  let fixedKm = 0;
  let fixedCursor = { x: depot.x, y: depot.y };
  pending.forEach((p) => {
    fixedKm += dist(fixedCursor, p) * KM_PER_UNIT;
    fixedCursor = { x: p.x, y: p.y };
  });

  return {
    stops,
    totalKm: cumulativeKm,
    totalMinutes: Math.round(minutes),
    fixedKm,
  };
}
