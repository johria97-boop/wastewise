import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Brain, Camera, Cpu, Leaf, MapPin, SlidersHorizontal, Trash2, Truck } from "lucide-react";
import { api } from "@/lib/api";
import { DemoTag, Eyebrow, PageHeading, Panel, PanelHeading } from "@/components/brand";
import { RoleGuard } from "@/components/dashboard-shell";
import { FlowChain } from "@/components/flow";
import { ForecastChart } from "@/components/charts";
import { LoadingState } from "@/components/states";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/ai")({
  head: () => ({
    meta: [
      { title: "AI Intelligence — WasteWise" },
      {
        name: "description",
        content: "Waste classification, fill prediction and dynamic collection priority powered by Python ML models.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AiPage,
});

const priorityBands = [
  { label: "Critical", count: 7, tone: "border-critical/40 bg-critical/10 text-critical", note: "Overflow < 1 hour" },
  { label: "High", count: 12, tone: "border-warn/40 bg-warn/10 text-warn", note: "Overflow < 4 hours" },
  { label: "Medium", count: 31, tone: "border-cyan/40 bg-cyan/10 text-cyan", note: "Overflow today" },
  { label: "Low", count: 78, tone: "border-border bg-muted text-muted-foreground", note: "Stable" },
];

function AiPage() {
  const predictions = useQuery({ queryKey: ["predictions"], queryFn: api.getPredictions });

  return (
    <RoleGuard allow={["authority", "admin"]}>
      <PageHeading
        eyebrow="Machine intelligence"
        title="AI Intelligence"
        subtitle="Three models run the ecosystem: classification at the bin, fill prediction in the cloud, priority scoring for the fleet."
        action={<DemoTag />}
      />

      <div className="space-y-4">
        <Panel>
          <PanelHeading title="AI waste classification" subtitle="Computer vision at the point of disposal" />
          <FlowChain
            size="sm"
            steps={[
              { label: "Camera", icon: Camera },
              { label: "Python ML", icon: Brain },
              { label: "Classification", icon: SlidersHorizontal },
              { label: "ESP32", icon: Cpu },
              { label: "Servo", icon: Trash2 },
            ]}
          />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-eco/40 bg-eco/5 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold">
                  <Leaf className="size-4 text-eco" /> Biodegradable
                </span>
                <span className="font-display text-2xl font-bold text-eco">94%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-eco" style={{ width: "94%" }} />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">Confidence on the last classified item</p>
            </div>
            <div className="rounded-2xl border border-cyan/40 bg-cyan/5 p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-semibold">
                  <Trash2 className="size-4 text-cyan" /> Non-Biodegradable
                </span>
                <span className="font-display text-2xl font-bold text-cyan">6%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-cyan" style={{ width: "6%" }} />
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">Servo routes to the blue chamber above 50%</p>
            </div>
          </div>
        </Panel>

        <Panel>
          <PanelHeading title="Fill prediction" subtitle="BIN-023 · gradient-boosted fill curve" action={<DemoTag live />} />
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface-2 p-3">
              <Eyebrow>Current</Eyebrow>
              <p className="mt-1 font-display text-3xl font-bold text-cyan">68%</p>
            </div>
            <div className="rounded-xl border border-warn/40 bg-warn/5 p-3">
              <Eyebrow>Predicted</Eyebrow>
              <p className="mt-1 font-display text-3xl font-bold text-warn">80% in 3 hours</p>
            </div>
          </div>
          {predictions.isLoading ? (
            <LoadingState label="Running prediction model…" />
          ) : (
            <ForecastChart data={predictions.data ?? []} />
          )}
        </Panel>

        <Panel>
          <PanelHeading
            title="Collection priority"
            subtitle="Score = fill level + prediction + location weight + fleet availability"
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {priorityBands.map((p) => (
              <div key={p.label} className={cn("rounded-2xl border p-4", p.tone)}>
                <p className="text-xs font-semibold uppercase tracking-wider">{p.label}</p>
                <p className="mt-2 font-display text-3xl font-bold tabular-nums">{p.count}</p>
                <p className="mt-1 text-[11px] opacity-80">{p.note}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            {[
              { icon: Trash2, label: "Fill level", weight: "40%" },
              { icon: Brain, label: "Prediction", weight: "30%" },
              { icon: MapPin, label: "Location", weight: "20%" },
              { icon: Truck, label: "Fleet availability", weight: "10%" },
            ].map((f) => (
              <div key={f.label} className="rounded-xl border border-border bg-surface-2 p-3">
                <f.icon className="size-4 text-cyan" />
                <p className="mt-2 text-xs font-semibold">{f.label}</p>
                <p className="text-[11px] text-muted-foreground">Weight {f.weight}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </RoleGuard>
  );
}
