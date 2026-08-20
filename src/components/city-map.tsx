import { useEffect, useMemo, useRef, useState } from "react";
import { Building2, Factory, Navigation, Truck } from "lucide-react";
import type { SmartBin } from "@/lib/mock-data";
import { pointAlong, type RouteStop } from "@/lib/routing";
import { cn } from "@/lib/utils";
import { DemoTag, StatusDot } from "./brand";

const statusColor: Record<SmartBin["status"], string> = {
  normal: "var(--eco)",
  high: "var(--warn)",
  critical: "var(--critical)",
};

const stopTone: Record<RouteStop["priority"], string> = {
  critical: "var(--critical)",
  high: "var(--warn)",
  medium: "var(--cyan)",
  low: "var(--muted-foreground)",
};

export const DEPOT = { x: 8, y: 46, label: "Central Depot" };
export const FACILITIES = [
  { x: 90, y: 84, label: "Recycling Facility" },
  { x: 70, y: 8, label: "Composting Unit" },
];

export function CityMap({
  bins,
  selectedId,
  onSelect,
  route,
  routeStops,
  activeStopId,
  onStopSelect,
  vehicleLabel = "VEH-07",
  guidance = false,
  showDensity = true,
  showFleet = true,
  height = 420,
}: {
  bins: SmartBin[];
  selectedId?: string | null | undefined;
  onSelect?: ((bin: SmartBin) => void) | undefined;
  route?: string[] | undefined;
  /** Ordered, optimized waypoints — enables animated turn-by-turn guidance. */
  routeStops?: RouteStop[] | undefined;
  activeStopId?: string | null | undefined;
  onStopSelect?: ((stop: RouteStop) => void) | undefined;
  vehicleLabel?: string | undefined;
  guidance?: boolean | undefined;
  showDensity?: boolean | undefined;
  showFleet?: boolean | undefined;
  height?: number | undefined;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const [hoverStop, setHoverStop] = useState<string | null>(null);

  const points = useMemo(() => {
    if (routeStops?.length) return [DEPOT, ...routeStops.map((s) => ({ x: s.x, y: s.y }))];
    if (route?.length) {
      return [
        DEPOT,
        ...route
          .map((id) => bins.find((b) => b.id === id))
          .filter((b): b is SmartBin => Boolean(b))
          .map((b) => ({ x: b.x, y: b.y })),
      ];
    }
    return null;
  }, [routeStops, route, bins]);

  const routePath = points ? points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") : null;
  const signature = routePath ?? "none";

  const { progress, recalculating } = useVehicleProgress(signature, guidance && !!points && points.length > 1);
  const vehicle = points && points.length > 1 ? pointAlong(points, progress) : null;

  const activeStop = routeStops?.find((s) => s.taskId === activeStopId || s.binId === activeStopId) ?? null;
  const nextStop = routeStops?.find((s) => s.status !== "collected") ?? null;

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-border bg-surface-2"
      style={{ height }}
    >
      <div className="absolute inset-0 grid-bg-sm opacity-70" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
        {/* arterial roads */}
        {[20, 46, 74].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2="100" y2={y} stroke="var(--border)" strokeWidth="0.5" />
        ))}
        {[18, 47, 76].map((x) => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2="100" stroke="var(--border)" strokeWidth="0.5" />
        ))}

        {showDensity &&
          bins.map((b) => (
            <circle
              key={`d-${b.id}`}
              cx={b.x}
              cy={b.y}
              r={b.fill / 12}
              fill={statusColor[b.status]}
              opacity={0.12}
            />
          ))}

        {routePath && (
          <g key={signature}>
            <path
              d={routePath}
              fill="none"
              stroke="var(--cyan)"
              strokeWidth="1.4"
              opacity="0.14"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-draw"
            />
            <path
              d={routePath}
              fill="none"
              stroke="var(--cyan)"
              strokeWidth="0.6"
              opacity="0.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d={routePath} fill="none" stroke="var(--cyan)" strokeWidth="0.6" className="animate-flow" />
          </g>
        )}

        {activeStop && (
          <line
            x1={activeStop.x}
            y1="0"
            x2={activeStop.x}
            y2="100"
            stroke="var(--cyan)"
            strokeWidth="0.3"
            opacity="0.25"
          />
        )}
      </svg>

      {/* depot */}
      <MapPin x={DEPOT.x} y={DEPOT.y} label={DEPOT.label} tone="cyan" icon={<Building2 className="size-3" />} />
      {FACILITIES.map((f) => (
        <MapPin key={f.label} x={f.x} y={f.y} label={f.label} tone="eco" icon={<Factory className="size-3" />} />
      ))}
      {showFleet && !guidance && (
        <>
          <MapPin x={34} y={46} label="VEH-07" tone="violet" icon={<Truck className="size-3" />} float />
          <MapPin x={72} y={70} label="VEH-03" tone="violet" icon={<Truck className="size-3" />} float />
        </>
      )}

      {/* animated guidance vehicle */}
      {vehicle && guidance && (
        <span
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${vehicle.x}%`, top: `${vehicle.y}%`, transition: "left 120ms linear, top 120ms linear" }}
        >
          <span className="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan/25 animate-ping-soft" />
          <span className="relative flex items-center gap-1 rounded-full border border-cyan/60 bg-popover/90 px-2 py-1 text-[10px] font-semibold text-cyan shadow-lg backdrop-blur">
            <Truck className="size-3" />
            {vehicleLabel}
          </span>
        </span>
      )}

      {/* interactive waypoints */}
      {routeStops?.map((stop) => {
        const active = activeStopId === stop.taskId || activeStopId === stop.binId || hoverStop === stop.taskId;
        const done = stop.status === "collected";
        return (
          <button
            key={stop.taskId}
            type="button"
            onClick={() => onStopSelect?.(stop)}
            onMouseEnter={() => setHoverStop(stop.taskId)}
            onMouseLeave={() => setHoverStop(null)}
            aria-label={`Stop ${stop.seq}: ${stop.binId}, ${stop.priority} priority, ETA ${stop.etaMinutes} minutes`}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2 focus-visible:outline-none"
            style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
          >
            <span
              className={cn(
                "grid size-6 place-items-center rounded-full border-2 font-mono text-[10px] font-bold transition-all duration-300",
                done ? "opacity-45" : "shadow-lg",
                active && "scale-125",
              )}
              style={{
                borderColor: stopTone[stop.priority],
                background: "var(--popover)",
                color: stopTone[stop.priority],
              }}
            >
              {done ? "✓" : stop.seq}
            </span>
            {active && (
              <span className="pointer-events-none absolute left-1/2 top-full z-30 mt-2 w-48 -translate-x-1/2 rounded-xl border border-border bg-popover p-2 text-left shadow-xl">
                <span className="block font-mono text-[11px] font-semibold">
                  Stop {stop.seq} · {stop.binId}
                </span>
                <span className="block text-[11px] text-muted-foreground">{stop.location}</span>
                <span className="mt-1 block text-[11px]">
                  Fill <strong className="tabular-nums">{stop.fill}%</strong> · {stop.priority} · ETA{" "}
                  <strong className="tabular-nums">{stop.etaMinutes} min</strong>
                </span>
                <span className="mt-1 block text-[10px] text-muted-foreground">
                  Leg {stop.legKm.toFixed(1)} km · {stop.cumulativeKm.toFixed(1)} km cumulative
                </span>
              </span>
            )}
          </button>
        );
      })}

      {bins.map((bin) => {
        const active = selectedId === bin.id || hover === bin.id;
        const onRoute = routeStops?.some((s) => s.binId === bin.id);
        return (
          <button
            key={bin.id}
            type="button"
            onClick={() => onSelect?.(bin)}
            onMouseEnter={() => setHover(bin.id)}
            onMouseLeave={() => setHover(null)}
            aria-label={`${bin.id}, ${bin.fill}% full, ${bin.status}`}
            className={cn(
              "absolute -translate-x-1/2 -translate-y-1/2 focus-visible:outline-none",
              onRoute && "pointer-events-none opacity-40",
            )}
            style={{ left: `${bin.x}%`, top: `${bin.y}%` }}
          >
            <span
              className={cn(
                "grid size-4 place-items-center rounded-full ring-2 ring-background transition-transform",
                bin.status === "critical" && !onRoute && "animate-pulse-critical",
                active && "scale-150",
              )}
              style={{ background: statusColor[bin.status] }}
            />
            {active && !onRoute && (
              <span className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 w-44 -translate-x-1/2 rounded-xl border border-border bg-popover p-2 text-left shadow-lg">
                <span className="block font-mono text-[11px] font-semibold">{bin.id}</span>
                <span className="block text-[11px] text-muted-foreground">{bin.location}</span>
                <span className="mt-1 block text-[11px]">
                  Fill <strong className="tabular-nums">{bin.fill}%</strong> · {bin.status}
                </span>
              </span>
            )}
          </button>
        );
      })}

      <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full border border-border bg-popover/80 px-2.5 py-1 backdrop-blur">
        <StatusDot />
        <span className="font-mono text-[10px] uppercase tracking-widest">
          {guidance ? "Route guidance" : "Live city grid"}
        </span>
      </div>
      <div className="absolute right-3 top-3 flex items-center gap-2">
        {recalculating && (
          <span className="rounded-full border border-cyan/50 bg-cyan/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-cyan">
            Recalculating…
          </span>
        )}
        <DemoTag />
      </div>

      {guidance && nextStop && (
        <div className="absolute bottom-3 right-3 flex max-w-[15rem] items-center gap-2 rounded-xl border border-cyan/40 bg-popover/90 px-3 py-2 backdrop-blur">
          <Navigation className="size-4 shrink-0 text-cyan" />
          <span className="text-left text-[11px] leading-tight">
            <span className="block font-semibold">
              Next: stop {nextStop.seq} · {nextStop.binId}
            </span>
            <span className="block text-muted-foreground">
              {nextStop.location} · ETA {nextStop.etaMinutes} min
            </span>
          </span>
        </div>
      )}

      <Legend />
    </div>
  );
}

/** Drives the guidance vehicle along the polyline and flags recalculations. */
function useVehicleProgress(signature: string, enabled: boolean) {
  const [progress, setProgress] = useState(0);
  const [recalculating, setRecalculating] = useState(false);
  const first = useRef(true);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    setProgress(0);
    if (first.current) {
      first.current = false;
      return;
    }
    setRecalculating(true);
    const t = setTimeout(() => setRecalculating(false), 1100);
    return () => clearTimeout(t);
  }, [signature]);

  useEffect(() => {
    if (!enabled) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(0.25);
      return;
    }
    const start = performance.now();
    const duration = 16000;
    const tick = (now: number) => {
      setProgress((((now - start) % duration) / duration));
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [enabled, signature]);

  return { progress, recalculating };
}

function Legend() {
  const items = [
    { label: "Normal", color: "var(--eco)" },
    { label: "High", color: "var(--warn)" },
    { label: "Critical", color: "var(--critical)" },
  ];
  return (
    <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-3 rounded-full border border-border bg-popover/80 px-3 py-1.5 backdrop-blur">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground">
          <span className="size-2 rounded-full" style={{ background: i.color }} />
          {i.label}
        </span>
      ))}
    </div>
  );
}

function MapPin({
  x,
  y,
  label,
  tone,
  icon,
  float = false,
}: {
  x: number;
  y: number;
  label: string;
  tone: "cyan" | "eco" | "violet";
  icon: React.ReactNode;
  float?: boolean;
}) {
  const toneClass = {
    cyan: "border-cyan/50 text-cyan",
    eco: "border-eco/50 text-eco",
    violet: "border-violet/50 text-violet",
  }[tone];

  return (
    <span
      className={cn(
        "absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full border bg-popover/85 px-2 py-1 text-[10px] font-medium backdrop-blur",
        toneClass,
        float && "animate-float",
      )}
      style={{ left: `${x}%`, top: `${y}%` }}
    >
      {icon}
      {label}
    </span>
  );
}
