import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Battery, CheckCircle2, Clock, Gauge, MapPin, Navigation, Truck } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { bins as allBins, fleetTasks as seedTasks, type FleetTask } from "@/lib/mock-data";
import { DemoTag, PageHeading, Panel, PanelHeading } from "@/components/brand";
import { KpiCard } from "@/components/kpi-card";
import { CityMap } from "@/components/city-map";
import { FlowChain } from "@/components/flow";
import { ErrorState, LoadingState } from "@/components/states";
import { cn } from "@/lib/utils";

const priorityTone = {
  critical: "border-critical/40 bg-critical/10 text-critical",
  high: "border-warn/40 bg-warn/10 text-warn",
  medium: "border-cyan/40 bg-cyan/10 text-cyan",
  low: "border-border bg-muted text-muted-foreground",
} as const;

const statusTone = {
  "on-route": "text-cyan",
  idle: "text-muted-foreground",
  maintenance: "text-warn",
  returning: "text-eco",
} as const;

export function FleetDashboard() {
  const [tasks, setTasks] = useState<FleetTask[]>(seedTasks);
  const vehiclesQuery = useQuery({ queryKey: ["fleet"], queryFn: api.getFleet });

  const routeIds = tasks.filter((t) => t.status !== "collected").map((t) => t.binId);
  const completed = tasks.filter((t) => t.status === "collected").length;

  const update = (id: string, status: FleetTask["status"]) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    const task = tasks.find((t) => t.id === id);
    toast.success(
      status === "in-progress" ? `Collection started at ${task?.binId}` : `${task?.binId} marked collected`,
      { description: status === "collected" ? "Bin status reset to normal · Digital Twin updated" : "Navigation active" },
    );
  };

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Fleet workspace"
        title="Collection Operations"
        subtitle="Optimized routes, live task priority and vehicle telemetry for today's collection window."
        action={<DemoTag />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Assigned Tasks" value={tasks.length} tone="cyan" icon={Truck} demo />
        <KpiCard label="Active Route" value={12} tone="violet" icon={Navigation} demo hint="RT-12 · 14.2 km" />
        <KpiCard label="Completed Today" value={completed + 9} tone="eco" icon={CheckCircle2} demo />
        <KpiCard label="Vehicle Capacity" value={62} suffix="%" tone="warn" icon={Gauge} demo hint="VEH-07 load" />
      </div>

      <Panel>
        <PanelHeading
          title="Optimized route RT-12"
          subtitle="Sequenced by fill level, overflow prediction and travel distance"
          action={<DemoTag live />}
        />
        <FlowChain
          size="sm"
          steps={[{ label: "Depot", icon: MapPin }, ...routeIds.map((id) => ({ label: id, icon: Truck }))]}
        />
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Stat label="Distance" value="14.2 km" hint="34% shorter than fixed route" />
          <Stat label="ETA" value="58 min" hint="Last stop 17:44" />
          <Stat label="Priority stops" value={`${tasks.filter((t) => t.priority === "critical").length} critical`} hint="Re-ranked 4 min ago" />
        </div>
        <div className="mt-4">
          <CityMap bins={allBins} route={routeIds} height={400} />
        </div>
      </Panel>

      <Panel>
        <PanelHeading title="Collection tasks" subtitle="Start navigation, then confirm collection at the bin" />
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {tasks.map((t) => (
            <article key={t.id} className="rounded-2xl border border-border bg-surface-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm font-semibold">{t.binId}</span>
                <span className={cn("rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider", priorityTone[t.priority])}>
                  {t.priority}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{t.location}</p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${t.fill}%`,
                    background: t.fill >= 85 ? "var(--critical)" : t.fill >= 70 ? "var(--warn)" : "var(--eco)",
                  }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Fill {t.fill}%</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3" /> {t.eta}
                </span>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  disabled={t.status !== "pending"}
                  onClick={() => update(t.id, "in-progress")}
                  className="flex-1 rounded-lg border border-border px-2.5 py-1.5 text-xs font-semibold transition-colors hover:border-cyan/50 disabled:opacity-50"
                >
                  Start Collection
                </button>
                <button
                  disabled={t.status === "collected"}
                  onClick={() => update(t.id, "collected")}
                  className="flex-1 rounded-lg bg-primary px-2.5 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                  {t.status === "collected" ? "Collected ✓" : "Mark Collected"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </Panel>

      <Panel>
        <PanelHeading title="Vehicle status" subtitle="Live fleet telemetry" action={<DemoTag live />} />
        {vehiclesQuery.isLoading ? (
          <LoadingState label="Connecting to fleet telemetry…" />
        ) : vehiclesQuery.isError ? (
          <ErrorState onRetry={() => vehiclesQuery.refetch()} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  {["Vehicle", "Driver", "Capacity", "Location", "Route", "Status"].map((h) => (
                    <th key={h} className="pb-2 label-eyebrow font-normal">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(vehiclesQuery.data ?? []).map((v) => (
                  <tr key={v.id} className="border-b border-border/60 last:border-0">
                    <td className="py-2.5 font-mono text-xs">{v.id}</td>
                    <td className="py-2.5">{v.driver}</td>
                    <td className="py-2.5">
                      <span className="inline-flex items-center gap-1.5">
                        <Battery className="size-3.5 text-muted-foreground" />
                        {v.capacity}%
                      </span>
                    </td>
                    <td className="py-2.5 text-muted-foreground">{v.location}</td>
                    <td className="py-2.5 font-mono text-xs">{v.route}</td>
                    <td className={cn("py-2.5 text-xs font-semibold capitalize", statusTone[v.status])}>{v.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface-2 p-3">
      <p className="label-eyebrow text-[9px]">{label}</p>
      <p className="mt-1 font-display text-lg font-bold">{value}</p>
      <p className="text-[11px] text-muted-foreground">{hint}</p>
    </div>
  );
}
