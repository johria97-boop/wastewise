import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Award, CheckCircle2, FileText, Gift, ImagePlus, Leaf, MapPin, Send } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { bins as allBins, type CitizenReport } from "@/lib/mock-data";
import { DemoTag, PageHeading, Panel, PanelHeading } from "@/components/brand";
import { KpiCard } from "@/components/kpi-card";
import { CityMap } from "@/components/city-map";
import { ParticipationChart, WasteGenerationChart } from "@/components/charts";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { cn } from "@/lib/utils";

const categories = [
  "Overflowing Bin",
  "Illegal Dumping",
  "Mixed Waste",
  "Open Waste",
  "Damaged Bin",
  "Other",
];

export const statusTone: Record<CitizenReport["status"], string> = {
  Submitted: "border-border bg-muted text-muted-foreground",
  "Under Review": "border-cyan/40 bg-cyan/10 text-cyan",
  Assigned: "border-violet/40 bg-violet/10 text-violet",
  "In Progress": "border-warn/40 bg-warn/10 text-warn",
  Resolved: "border-eco/40 bg-eco/10 text-eco",
};

export function CitizenDashboard() {
  const reportsQuery = useQuery({ queryKey: ["reports"], queryFn: api.getReports });
  const analytics = useQuery({ queryKey: ["analytics"], queryFn: api.getAnalytics });

  const [category, setCategory] = useState<string>(categories[0] ?? "Overflowing Bin");
  const [location, setLocation] = useState("Sector 62 — Metro Gate 3");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [local, setLocal] = useState<CitizenReport[]>([]);

  const mine = [...local, ...(reportsQuery.data ?? []).filter((r) => r.citizen === "Ananya Rao")];

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      toast.error("Add a short description so the ward team can act.");
      return;
    }
    setSubmitting(true);
    const created = await api.createReport({
      issue: category ?? "Other",
      location,
      priority: category === "Overflowing Bin" ? "high" : "medium",
    });
    setLocal((p) => [created, ...p]);
    setDescription("");
    setImage(null);
    setSubmitting(false);
    toast.success(`Report ${created.id} submitted`, { description: "Authority review starts within 30 minutes." });
  };

  return (
    <div className="space-y-6">
      <PageHeading
        eyebrow="Citizen workspace"
        title="Your City. Your Impact."
        subtitle="Report waste issues, follow them to resolution and earn Green Points for keeping your ward clean."
        action={<DemoTag />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Reports Submitted" value={mine.length + 9} tone="cyan" icon={FileText} demo />
        <KpiCard label="Reports Resolved" value={7} tone="eco" icon={CheckCircle2} demo />
        <KpiCard label="Green Points" value={1240} tone="warn" icon={Gift} demo hint="1,240 / 1,500 to next tier" />
        <KpiCard label="Contribution" value={92} suffix="%" tone="violet" icon={Leaf} demo hint="Ward participation score" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr]">
        <Panel>
          <PanelHeading title="Report waste" subtitle="Photo, location and category go straight to the ward desk" />
          <form onSubmit={submit} className="space-y-3">
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface-2 p-6 text-center hover:border-cyan/50">
              <ImagePlus className="size-5 text-cyan" />
              <span className="text-xs text-muted-foreground">
                {image ? image : "Upload a photo of the issue"}
              </span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => setImage(e.target.files?.[0]?.name ?? null)}
              />
            </label>

            <div>
              <label htmlFor="loc" className="label-eyebrow">
                Location
              </label>
              <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-3">
                <MapPin className="size-4 text-cyan" />
                <input
                  id="loc"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-transparent py-2.5 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="cat" className="label-eyebrow">
                Issue category
              </label>
              <select
                id="cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-cyan/60"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="desc" className="label-eyebrow">
                Description
              </label>
              <textarea
                id="desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Bin overflowing onto the footpath since morning…"
                className="mt-1.5 w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-cyan/60"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60"
            >
              <Send className="size-4" />
              {submitting ? "Submitting…" : "Submit report"}
            </button>
          </form>
        </Panel>

        <Panel>
          <PanelHeading title="Pick the spot" subtitle="Tap a bin near the issue to attach its ID" action={<DemoTag live />} />
          <CityMap
            bins={allBins}
            onSelect={(b) => {
              setLocation(b.location);
              toast(`Location set to ${b.id}`, { description: b.location });
            }}
            showFleet={false}
            height={430}
          />
        </Panel>
      </div>

      <Panel>
        <PanelHeading title="My reports" subtitle="Submitted → Under review → Assigned → In progress → Resolved" />
        {reportsQuery.isLoading ? (
          <LoadingState label="Fetching your reports…" />
        ) : reportsQuery.isError ? (
          <ErrorState onRetry={() => reportsQuery.refetch()} />
        ) : mine.length === 0 ? (
          <EmptyState title="No reports yet" description="Submit your first waste report to start earning Green Points." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  {["Report ID", "Location", "Issue", "Date", "Status", "Reward"].map((h) => (
                    <th key={h} className="pb-2 label-eyebrow font-normal">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {mine.map((r) => (
                  <tr key={r.id} className="border-b border-border/60 last:border-0">
                    <td className="py-2.5 font-mono text-xs">{r.id}</td>
                    <td className="py-2.5 text-muted-foreground">{r.location}</td>
                    <td className="py-2.5">{r.issue}</td>
                    <td className="py-2.5 text-muted-foreground">{r.date}</td>
                    <td className="py-2.5">
                      <span className={cn("rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider", statusTone[r.status])}>
                        {r.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-eco">{r.reward ? `+${r.reward}` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {analytics.data && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel>
            <PanelHeading title="City impact" subtitle="Reports vs resolved issues" action={<DemoTag />} />
            <ParticipationChart data={analytics.data.citizenParticipation} />
          </Panel>
          <Panel>
            <PanelHeading title="Waste reported by type" subtitle="Community-wide, last week (kg)" action={<DemoTag />} />
            <WasteGenerationChart data={analytics.data.wasteGeneration} />
          </Panel>
        </div>
      )}

      <Panel>
        <PanelHeading title="Rewards progress" subtitle="Green Points earned through verified reports" />
        <RewardsProgress />
      </Panel>
    </div>
  );
}

export function RewardsProgress() {
  const points = 1240;
  const goal = 1500;
  const tiers = [
    { name: "Eco Citizen", need: 250, icon: Leaf },
    { name: "Green Contributor", need: 750, icon: Gift },
    { name: "Waste Warrior", need: 1500, icon: Award },
    { name: "City Champion", need: 3000, icon: Award },
  ];

  return (
    <div>
      <div className="flex items-end justify-between">
        <p className="font-display text-3xl font-bold text-eco tabular-nums">
          {points.toLocaleString()} <span className="text-sm text-muted-foreground">Green Points</span>
        </p>
        <p className="text-xs text-muted-foreground">
          {points.toLocaleString()} / {goal.toLocaleString()} to Waste Warrior
        </p>
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-eco transition-all" style={{ width: `${(points / goal) * 100}%` }} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiers.map((t) => {
          const unlocked = points >= t.need;
          return (
            <div
              key={t.name}
              className={cn(
                "rounded-xl border p-3",
                unlocked ? "border-eco/40 bg-eco/5" : "border-border bg-surface-2 opacity-70",
              )}
            >
              <t.icon className={cn("size-4", unlocked ? "text-eco" : "text-muted-foreground")} />
              <p className="mt-2 text-sm font-semibold">{t.name}</p>
              <p className="text-[11px] text-muted-foreground">
                {unlocked ? "Unlocked" : `${t.need.toLocaleString()} points`}
              </p>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        Green Points are a civic recognition programme — redeemable against municipal services, never a currency.
      </p>
    </div>
  );
}
