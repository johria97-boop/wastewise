import { useQuery } from "@tanstack/react-query";
import { Brain, Cpu, Database, Factory, Recycle, Trash2, Truck, Users, Wifi } from "lucide-react";
import { api } from "@/lib/api";
import { bins as allBins, cityStats } from "@/lib/mock-data";
import { DemoTag, Eyebrow, PageHeading, Panel, PanelHeading, StatusDot } from "@/components/brand";
import { KpiCard } from "@/components/kpi-card";
import { CityMap } from "@/components/city-map";
import { FlowChain } from "@/components/flow";
import { CompositionChart, DistanceChart, EfficiencyChart, ParticipationChart } from "@/components/charts";
import { LoadingState } from "@/components/states";

export function AdminDashboard() {
  const analytics = useQuery({ queryKey: ["analytics"], queryFn: api.getAnalytics });
  const status = useQuery({ queryKey: ["system-status"], queryFn: api.getSystemStatus });

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Admin workspace"
        title="Ecosystem Intelligence"
        subtitle="One control surface for hardware, models, data and the people using them."
        action={<DemoTag />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total Bins" value={cityStats.totalBins} tone="cyan" icon={Trash2} demo />
        <KpiCard label="Total Waste" value={4.8} decimals={1} suffix="K kg" tone="eco" icon={Recycle} demo />
        <KpiCard label="Active Fleet" value={cityStats.activeFleet} tone="violet" icon={Truck} demo />
        <KpiCard label="Citizen Participation" value={8.4} decimals={1} suffix="K" tone="warn" icon={Users} demo />
        <KpiCard label="Recycling Rate" value={cityStats.recyclingRate} suffix="%" tone="eco" icon={Factory} demo />
        <KpiCard label="Collection Efficiency" value={cityStats.collectionEfficiency} suffix="%" tone="cyan" icon={Brain} demo />
      </div>

      <Panel>
        <PanelHeading title="System overview" subtitle="End-to-end data path across the ecosystem" />
        <FlowChain
          steps={[
            { label: "IoT", icon: Wifi },
            { label: "AI", icon: Brain },
            { label: "Database", icon: Database },
            { label: "Digital Twin", icon: Cpu },
            { label: "Fleet", icon: Truck },
            { label: "Recycling", icon: Factory },
          ]}
        />
      </Panel>

      <Panel>
        <PanelHeading title="Waste Digital Twin" subtitle="One digital source of truth." action={<DemoTag live />} />
        <CityMap bins={allBins} height={430} />
      </Panel>

      <Panel>
        <PanelHeading title="System health" subtitle="Live component status across hardware and services" action={<DemoTag live />} />
        {status.isLoading ? (
          <LoadingState label="Polling component health…" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(status.data ?? []).map((s) => (
              <div key={s.name} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-2 p-3">
                <div>
                  <p className="text-sm font-semibold">{s.name}</p>
                  <p className="text-[11px] text-muted-foreground">{s.detail}</p>
                </div>
                <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-eco">
                  <StatusDot /> Online
                </span>
              </div>
            ))}
          </div>
        )}
      </Panel>

      {analytics.data && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel>
            <PanelHeading title="Collection efficiency" subtitle="Weekly trend vs overflow incidents" action={<DemoTag />} />
            <EfficiencyChart data={analytics.data.collectionEfficiency} />
          </Panel>
          <Panel>
            <PanelHeading title="Fleet distance" subtitle="Fixed routes vs AI-optimized" action={<DemoTag />} />
            <DistanceChart data={analytics.data.fleetDistance} />
          </Panel>
          <Panel>
            <PanelHeading title="Citizen participation" subtitle="Reports and resolutions per month" action={<DemoTag />} />
            <ParticipationChart data={analytics.data.citizenParticipation} />
          </Panel>
          <Panel>
            <PanelHeading title="Waste composition" subtitle="AI-classified streams" action={<DemoTag />} />
            <CompositionChart data={analytics.data.wasteComposition} />
          </Panel>
        </div>
      )}

      <Panel>
        <Eyebrow>Data model</Eyebrow>
        <p className="mt-2 text-sm text-muted-foreground">
          PostgreSQL entities served through the Node.js / Express REST layer.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            "users",
            "roles",
            "smart_bins",
            "sensor_readings",
            "waste_classifications",
            "predictions",
            "citizen_reports",
            "vehicles",
            "fleet_tasks",
            "routes",
            "collection_records",
            "notifications",
            "rewards",
            "system_logs",
          ].map((t) => (
            <span key={t} className="rounded-lg border border-border bg-surface-2 px-2 py-1 font-mono text-[11px] text-cyan">
              {t}
            </span>
          ))}
        </div>
      </Panel>
    </div>
  );
}
