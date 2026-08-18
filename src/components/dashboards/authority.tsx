import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  Building2,
  ClipboardList,
  Cpu,
  Radio,
  Siren,
  Trash2,
  Truck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { bins as allBins, cityStats, type SmartBin } from "@/lib/mock-data";
import { DemoTag, Eyebrow, PageHeading, Panel, PanelHeading } from "@/components/brand";
import { KpiCard } from "@/components/kpi-card";
import { CityMap } from "@/components/city-map";
import { FlowChain } from "@/components/flow";
import {
  CompositionChart,
  EfficiencyChart,
  FillTrendChart,
  ForecastChart,
  WasteGenerationChart,
} from "@/components/charts";
import { ErrorState, LoadingState } from "@/components/states";
import { cn } from "@/lib/utils";

const priorityTone = {
  critical: "text-critical border-critical/40 bg-critical/10",
  high: "text-warn border-warn/40 bg-warn/10",
  medium: "text-cyan border-cyan/40 bg-cyan/10",
  low: "text-muted-foreground border-border bg-muted",
} as const;

export function AuthorityDashboard() {
  const [selected, setSelected] = useState<SmartBin | null>(allBins[0] ?? null);
  const [alertResolved, setAlertResolved] = useState(false);

  const binsQuery = useQuery({ queryKey: ["bins"], queryFn: api.getBins });
  const analytics = useQuery({ queryKey: ["analytics"], queryFn: api.getAnalytics });

  const bins = binsQuery.data ?? [];
  const priority = [...bins]
    .sort((a, b) => b.fill - a.fill)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Authority workspace"
        title="City Waste Command Center"
        subtitle="Monitor every bin, receive predictive and GSM alerts, and assign collection before overflow happens."
        action={<DemoTag />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Total Smart Bins" value={cityStats.totalBins} tone="cyan" icon={Trash2} demo hint="Across 5 wards" />
        <KpiCard label="Critical Bins" value={cityStats.criticalBins} pad={2} tone="critical" icon={Siren} demo hint="Needs action now" />
        <KpiCard label="Pending Reports" value={cityStats.pendingReports} tone="warn" icon={ClipboardList} demo hint="Awaiting review" />
        <KpiCard label="Active Collection Tasks" value={cityStats.activeTasks} tone="eco" icon={Truck} demo hint="Assigned to fleet" />
      </div>

      {/* Critical alert */}
      <Panel className={cn("border-critical/40", !alertResolved && "animate-pulse-critical")} >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-critical/15 text-critical">
              <AlertTriangle className="size-5" />
            </span>
            <div>
              <Eyebrow className="text-critical">⚠ Critical bin alert</Eyebrow>
              <h3 className="mt-1 font-display text-xl font-bold">
                BIN-023 — <span className="text-critical">91% Full</span>
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Predicted overflow in <strong className="text-foreground">45 minutes</strong> · Sector 62 — Metro Gate 3
              </p>
              <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-eco/40 bg-eco/10 px-2.5 py-1 text-xs text-eco">
                <Radio className="size-3.5" /> GSM: SMS SENT ✓
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-3">
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setAlertResolved(true);
                  toast.success("Collection assigned to VEH-07", {
                    description: "Route RT-12 re-optimized · ETA 12 minutes",
                  });
                }}
                className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                {alertResolved ? "Assigned ✓" : "Assign Collection"}
              </button>
              <button
                onClick={() => setSelected(allBins[0] ?? null)}
                className="rounded-xl border border-border bg-surface-2 px-4 py-2 text-sm font-semibold hover:border-cyan/50"
              >
                View Bin
              </button>
            </div>
            <FlowChain
              size="sm"
              steps={[
                { label: "ESP32", icon: Cpu },
                { label: "GSM", icon: Radio },
                { label: "SMS", icon: Radio },
                { label: "Authority", icon: Building2 },
              ]}
            />
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Panel>
          <PanelHeading
            title="Live city map"
            subtitle="Green = normal · Yellow = high · Red = critical"
            action={<DemoTag live />}
          />
          {binsQuery.isLoading ? (
            <LoadingState label="Loading bin telemetry…" />
          ) : binsQuery.isError ? (
            <ErrorState onRetry={() => binsQuery.refetch()} />
          ) : (
            <CityMap bins={bins} selectedId={selected?.id ?? null} onSelect={setSelected} height={430} />
          )}
        </Panel>

        <div className="space-y-4">
          <Panel>
            <PanelHeading title={selected ? selected.id : "Select a bin"} subtitle={selected?.location ?? ""} />
            {selected ? (
              <dl className="space-y-2 text-sm">
                <Row label="Fill" value={`${selected.fill}%`} tone={selected.status} />
                <Row label="Zone" value={selected.zone} />
                <Row label="Waste type" value={selected.wasteType} />
                <Row label="Predicted overflow" value={selected.predictedOverflow} />
                <Row label="Last collection" value={selected.lastCollection} />
                <Row label="Sensor" value={selected.sensor} tone={selected.sensor === "online" ? "normal" : "critical"} />
                <Row label="GSM" value={selected.gsm} tone={selected.gsm === "online" ? "normal" : "critical"} />
                <div className="pt-2">
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${selected.fill}%`,
                        background:
                          selected.status === "critical"
                            ? "var(--critical)"
                            : selected.status === "high"
                              ? "var(--warn)"
                              : "var(--eco)",
                      }}
                    />
                  </div>
                </div>
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">Click any marker to inspect its live state.</p>
            )}
          </Panel>

          <Panel>
            <PanelHeading title="Collection priority" subtitle="Recomputed from fill, prediction and fleet availability" />
            <ol className="space-y-2">
              {priority.map((b, i) => {
                const p = b.fill >= 85 ? "critical" : b.fill >= 70 ? "high" : "medium";
                return (
                  <li key={b.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-2 px-3 py-2">
                    <span className="flex items-center gap-2 text-sm">
                      <span className="font-mono text-xs text-muted-foreground">{i + 1}.</span>
                      <span className="font-semibold">{b.id}</span>
                    </span>
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider", priorityTone[p])}>
                      {p} · {b.fill}%
                    </span>
                  </li>
                );
              })}
            </ol>
          </Panel>
        </div>
      </div>

      {/* Analytics */}
      {analytics.isLoading ? (
        <LoadingState label="Computing ward analytics…" />
      ) : analytics.isError || !analytics.data ? (
        <ErrorState onRetry={() => analytics.refetch()} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel>
            <PanelHeading title="Fill level trend" subtitle="Ultrasonic readings via MQTT" action={<DemoTag live />} />
            <FillTrendChart data={analytics.data.fillTrend} />
          </Panel>
          <Panel>
            <PanelHeading title="Overflow prediction" subtitle="Next 4 hours for BIN-023 cluster" action={<DemoTag />} />
            <ForecastChart data={analytics.data.fillTrend.map((d, i) => ({
              time: d.time,
              actual: i <= 3 ? d.bin023 : null,
              predicted: Math.min(100, d.bin023 + i * 2),
            }))} />
          </Panel>
          <Panel>
            <PanelHeading title="Waste generation" subtitle="Biodegradable vs non-biodegradable (kg)" action={<DemoTag />} />
            <WasteGenerationChart data={analytics.data.wasteGeneration} />
          </Panel>
          <Panel>
            <PanelHeading title="Collection efficiency" subtitle="Efficiency % vs overflow incidents" action={<DemoTag />} />
            <EfficiencyChart data={analytics.data.collectionEfficiency} />
          </Panel>
          <Panel className="lg:col-span-2">
            <PanelHeading title="Waste composition" subtitle="Classified by the AI engine" action={<DemoTag />} />
            <div className="grid gap-4 sm:grid-cols-[1fr_1.2fr]">
              <CompositionChart data={analytics.data.wasteComposition} />
              <div className="grid content-center gap-3 sm:grid-cols-2">
                <MiniStat icon={Users} label="Citizen reports today" value="23" />
                <MiniStat icon={Truck} label="Vehicles deployed" value="14" />
                <MiniStat icon={Siren} label="Predicted risks" value="11" />
                <MiniStat icon={Trash2} label="Waste collected" value="4.8K kg" />
              </div>
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "normal" | "high" | "critical" | undefined }) {
  const toneClass =
    tone === "critical" ? "text-critical" : tone === "high" ? "text-warn" : tone === "normal" ? "text-eco" : "";
  return (
    <div className="flex items-center justify-between gap-3 border-b border-border pb-1.5 last:border-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("text-sm font-medium capitalize", toneClass)}>{value}</dd>
    </div>
  );
}

function MiniStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface-2 p-3">
      <Icon className="size-4 text-cyan" />
      <p className="mt-2 font-display text-xl font-bold">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}
