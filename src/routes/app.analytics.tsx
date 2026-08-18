import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { DemoTag, PageHeading, Panel, PanelHeading } from "@/components/brand";
import { RoleGuard } from "@/components/dashboard-shell";
import {
  CompositionChart,
  DistanceChart,
  EfficiencyChart,
  FillTrendChart,
  ForecastChart,
  ParticipationChart,
  WasteGenerationChart,
} from "@/components/charts";
import { ErrorState, LoadingState } from "@/components/states";
import { KpiCard } from "@/components/kpi-card";
import { Recycle, Siren, Truck, Users } from "lucide-react";

export const Route = createFileRoute("/app/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — WasteWise" },
      { name: "description", content: "Waste generation, prediction accuracy, fleet distance, recycling and participation analytics." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const analytics = useQuery({ queryKey: ["analytics"], queryFn: api.getAnalytics });
  const predictions = useQuery({ queryKey: ["predictions"], queryFn: api.getPredictions });

  return (
    <RoleGuard allow={["authority", "admin"]}>
      <PageHeading
        eyebrow="Analytics"
        title="City Waste Analytics"
        subtitle="Turning waste data into real-world action across wards, fleets and citizens."
        action={<DemoTag />}
      />

      {analytics.isLoading ? (
        <LoadingState label="Aggregating city analytics…" />
      ) : analytics.isError || !analytics.data ? (
        <ErrorState onRetry={() => analytics.refetch()} />
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Recycling Rate" value={63} suffix="%" tone="eco" icon={Recycle} demo />
            <KpiCard label="Overflow Incidents" value={2} tone="critical" icon={Siren} demo hint="This week" />
            <KpiCard label="Fleet Distance Saved" value={34} suffix="%" tone="cyan" icon={Truck} demo />
            <KpiCard label="Participating Citizens" value={8.4} decimals={1} suffix="K" tone="violet" icon={Users} demo />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel>
              <PanelHeading title="Waste generation trend" subtitle="Biodegradable vs non-biodegradable (kg)" action={<DemoTag />} />
              <WasteGenerationChart data={analytics.data.wasteGeneration} />
            </Panel>
            <Panel>
              <PanelHeading title="Fill level trend" subtitle="Live sensor readings" action={<DemoTag live />} />
              <FillTrendChart data={analytics.data.fillTrend} />
            </Panel>
            <Panel>
              <PanelHeading title="Fill-level prediction" subtitle="Model forecast vs measured" action={<DemoTag />} />
              {predictions.isLoading ? <LoadingState /> : <ForecastChart data={predictions.data ?? []} />}
            </Panel>
            <Panel>
              <PanelHeading title="Collection efficiency & overflow" subtitle="Weekly" action={<DemoTag />} />
              <EfficiencyChart data={analytics.data.collectionEfficiency} />
            </Panel>
            <Panel>
              <PanelHeading title="Fleet distance" subtitle="Fixed vs AI-optimized routing" action={<DemoTag />} />
              <DistanceChart data={analytics.data.fleetDistance} />
            </Panel>
            <Panel>
              <PanelHeading title="Citizen participation" subtitle="Reports and resolutions" action={<DemoTag />} />
              <ParticipationChart data={analytics.data.citizenParticipation} />
            </Panel>
            <Panel className="lg:col-span-2">
              <PanelHeading title="Waste composition & recycling mix" subtitle="Classified by the AI engine" action={<DemoTag />} />
              <CompositionChart data={analytics.data.wasteComposition} />
            </Panel>
          </div>
        </div>
      )}
    </RoleGuard>
  );
}
