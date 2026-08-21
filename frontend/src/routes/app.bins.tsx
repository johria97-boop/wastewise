import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Camera, Cpu, Radio, Recycle, Ruler, SlidersHorizontal, Trash2, Wifi } from "lucide-react";
import { api } from "@/lib/api";
import type { SmartBin } from "@/lib/mock-data";
import { DemoTag, Eyebrow, PageHeading, Panel, PanelHeading } from "@/components/brand";
import { RoleGuard } from "@/components/dashboard-shell";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/bins")({
  head: () => ({
    meta: [
      { title: "Smart Bin Network — WasteWise" },
      { name: "description", content: "Live fill level, sensor, GSM and prediction state for every WasteWise smart bin." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: BinsPage,
});

const filters = ["all", "critical", "high", "normal"] as const;

function BinsPage() {
  const { user } = useAuth();
  const citizenView = user?.role === "citizen";
  const binsQuery = useQuery({ queryKey: ["bins"], queryFn: api.getBins });
  const [filter, setFilter] = useState<(typeof filters)[number]>("all");
  const [selected, setSelected] = useState<SmartBin | null>(null);

  const bins = (binsQuery.data ?? []).filter((b) => filter === "all" || b.status === filter);
  const detail = selected ?? bins[0] ?? null;

  return (
    <RoleGuard allow={["citizen", "authority", "fleet", "admin"]}>
      <PageHeading
        eyebrow={citizenView ? "Citizen map" : "IoT network"}
        title={citizenView ? "Nearby Smart Bins" : "Smart Bin Network"}
        subtitle={
          citizenView
            ? "Check the nearest bins and spot which areas need attention before they overflow."
            : "Every node reports fill level over MQTT and escalates critical conditions through the GSM module."
        }
        action={<DemoTag live />}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <SlidersHorizontal className="size-4 text-muted-foreground" />
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium capitalize transition-colors",
              filter === f ? "border-cyan/60 bg-cyan/10 text-cyan" : "border-border bg-surface-2 text-muted-foreground hover:text-foreground",
            )}
          >
            {f}
          </button>
        ))}
      </div>

      {binsQuery.isLoading ? (
        <LoadingState label="Reading ultrasonic sensors…" />
      ) : binsQuery.isError ? (
        <ErrorState onRetry={() => binsQuery.refetch()} />
      ) : bins.length === 0 ? (
        <EmptyState title="No bins match this filter" description="Try a different status filter to see network nodes." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {bins.map((b) => (
            <button
              key={b.id}
              onClick={() => setSelected(b)}
              className={cn(
                "rounded-2xl glass p-4 text-left transition-all hover:-translate-y-0.5",
                detail?.id === b.id && "glow-ring",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold">{b.id}</span>
                <span
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider",
                    b.status === "critical"
                      ? "border-critical/40 bg-critical/10 text-critical"
                      : b.status === "high"
                        ? "border-warn/40 bg-warn/10 text-warn"
                        : "border-eco/40 bg-eco/10 text-eco",
                  )}
                >
                  {b.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{b.location}</p>
              <p className="mt-3 font-display text-3xl font-bold tabular-nums">{b.fill}%</p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${b.fill}%`,
                    background:
                      b.status === "critical" ? "var(--critical)" : b.status === "high" ? "var(--warn)" : "var(--eco)",
                  }}
                />
              </div>
              <dl className="mt-3 space-y-1 text-[11px] text-muted-foreground">
                <div className="flex justify-between">
                  <dt>Waste type</dt>
                  <dd className="capitalize text-foreground">{b.wasteType}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Sensor</dt>
                  <dd className={b.sensor === "online" ? "text-eco" : "text-critical"}>{b.sensor}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>GSM</dt>
                  <dd className={b.gsm === "online" ? "text-eco" : "text-critical"}>{b.gsm}</dd>
                </div>
                <div className="flex justify-between">
                  <dt>Prediction</dt>
                  <dd className="text-foreground">{b.predictedOverflow}</dd>
                </div>
              </dl>
            </button>
          ))}
        </div>
      )}

      {detail && !citizenView && (
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <Panel>
            <PanelHeading title={`${detail.id} — hardware`} subtitle={detail.location} />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { icon: Cpu, label: "ESP32", note: "Controller" },
                { icon: Ruler, label: "Ultrasonic", note: "Fill sensing" },
                { icon: Camera, label: "Camera", note: "Classification" },
                { icon: SlidersHorizontal, label: "Servo", note: "Segregation flap" },
                { icon: Radio, label: "GSM", note: "SMS escalation" },
              ].map((h) => (
                <div key={h.label} className="rounded-xl border border-border bg-surface-2 p-3 text-center">
                  <h.icon className="mx-auto size-4 text-cyan" />
                  <p className="mt-2 text-xs font-semibold">{h.label}</p>
                  <p className="text-[10px] text-muted-foreground">{h.note}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-3 py-2 text-[11px] text-muted-foreground">
              <Wifi className="size-3.5 text-eco" />
              Publishing to <span className="font-mono text-foreground">city/bins/{detail.id.toLowerCase()}/fill</span>{" "}
              every 60s
            </div>
          </Panel>

          <Panel>
            <PanelHeading title="Dual-chamber segregation" subtitle="Servo routes each classified item" />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-eco/40 bg-eco/5 p-4">
                <Recycle className="size-5 text-eco" />
                <p className="mt-2 font-display text-sm font-bold">GREEN BIN</p>
                <Eyebrow>Biodegradable</Eyebrow>
                <p className="mt-3 font-display text-2xl font-bold text-eco">{Math.round(detail.fill * 0.6)}%</p>
              </div>
              <div className="rounded-2xl border border-cyan/40 bg-cyan/5 p-4">
                <Trash2 className="size-5 text-cyan" />
                <p className="mt-2 font-display text-sm font-bold">BLUE BIN</p>
                <Eyebrow>Non-Biodegradable</Eyebrow>
                <p className="mt-3 font-display text-2xl font-bold text-cyan">{Math.round(detail.fill * 0.4)}%</p>
              </div>
            </div>
          </Panel>
        </div>
      )}
    </RoleGuard>
  );
}
