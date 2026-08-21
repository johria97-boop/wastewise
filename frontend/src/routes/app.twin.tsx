import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Activity, Cpu, Factory, Siren, Trash2, Truck, Users } from "lucide-react";
import { api } from "@/lib/api";
import { cityStats, type SmartBin } from "@/lib/mock-data";
import { DemoTag, Eyebrow, PageHeading, Panel, PanelHeading, StatusDot } from "@/components/brand";
import { RoleGuard } from "@/components/dashboard-shell";
import { CityMap } from "@/components/city-map";
import { LoadingState } from "@/components/states";

export const Route = createFileRoute("/app/twin")({
  head: () => ({
    meta: [
      { title: "Waste Digital Twin — WasteWise" },
      { name: "description", content: "A live digital model of the city's bins, fleet, routes, reports and recycling facilities." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TwinPage,
});

function TwinPage() {
  const binsQuery = useQuery({ queryKey: ["bins"], queryFn: api.getBins });
  const [selected, setSelected] = useState<SmartBin | null>(null);

  const state = [
    { icon: Trash2, label: "Bins", value: cityStats.totalBins, tone: "text-cyan" },
    { icon: Siren, label: "Critical", value: "07", tone: "text-critical" },
    { icon: Truck, label: "Vehicles", value: cityStats.activeFleet, tone: "text-violet" },
    { icon: Users, label: "Reports", value: cityStats.citizenReports, tone: "text-warn" },
    { icon: Activity, label: "Predicted Risks", value: cityStats.predictedRisks, tone: "text-eco" },
  ];

  return (
    <RoleGuard allow={["authority", "fleet", "admin"]}>
      <PageHeading
        eyebrow="Digital twin"
        title="Waste Digital Twin"
        subtitle="One digital source of truth."
        action={<DemoTag live />}
      />

      <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
        <Panel className="p-3">
          {binsQuery.isLoading ? (
            <LoadingState label="Rebuilding the twin from live telemetry…" />
          ) : (
            <CityMap
              bins={binsQuery.data ?? []}
              selectedId={selected?.id ?? null}
              onSelect={setSelected}
              route={["BIN-023", "BIN-004", "BIN-041", "BIN-017"]}
              height={560}
            />
          )}
        </Panel>

        <div className="space-y-4">
          <Panel>
            <PanelHeading title="Live system state" subtitle="Refreshed from the MQTT stream" action={<StatusDot />} />
            <div className="grid gap-2">
              {state.map((s) => (
                <div key={s.label} className="flex items-center justify-between rounded-xl border border-border bg-surface-2 px-3 py-2">
                  <span className="inline-flex items-center gap-2 text-sm">
                    <s.icon className={`size-4 ${s.tone}`} />
                    {s.label}
                  </span>
                  <span className={`font-display text-xl font-bold tabular-nums ${s.tone}`}>{s.value}</span>
                </div>
              ))}
            </div>
          </Panel>

          <Panel>
            <PanelHeading title={selected ? selected.id : "Twin inspector"} subtitle={selected?.location ?? "Select any glowing marker"} />
            {selected ? (
              <ul className="space-y-1.5 text-sm">
                <li className="flex justify-between"><span className="text-muted-foreground">Fill</span><strong>{selected.fill}%</strong></li>
                <li className="flex justify-between"><span className="text-muted-foreground">Status</span><strong className="capitalize">{selected.status}</strong></li>
                <li className="flex justify-between"><span className="text-muted-foreground">Predicted overflow</span><strong>{selected.predictedOverflow}</strong></li>
                <li className="flex justify-between"><span className="text-muted-foreground">Last collection</span><strong>{selected.lastCollection}</strong></li>
                <li className="flex justify-between"><span className="text-muted-foreground">Capacity</span><strong>{selected.capacityKg} kg</strong></li>
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Markers pulse red when the prediction engine expects overflow within the hour.
              </p>
            )}
          </Panel>

          <Panel>
            <Eyebrow>Twin layers</Eyebrow>
            <ul className="mt-3 space-y-2 text-sm">
              {[
                { icon: Trash2, label: "Smart bins & waste density" },
                { icon: Truck, label: "Fleet positions & routes" },
                { icon: Users, label: "Citizen reports" },
                { icon: Factory, label: "Recycling & composting facilities" },
                { icon: Cpu, label: "Prediction overlay" },
              ].map((l) => (
                <li key={l.label} className="flex items-center gap-2 text-muted-foreground">
                  <l.icon className="size-4 text-cyan" />
                  {l.label}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </RoleGuard>
  );
}
