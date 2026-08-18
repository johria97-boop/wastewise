import { createFileRoute } from "@tanstack/react-router";
import { Gift, Leaf, Recycle, Users } from "lucide-react";
import { DemoTag, PageHeading, Panel, PanelHeading } from "@/components/brand";
import { RoleGuard } from "@/components/dashboard-shell";
import { RewardsProgress } from "@/components/dashboards/citizen";
import { KpiCard } from "@/components/kpi-card";

export const Route = createFileRoute("/app/rewards")({
  head: () => ({
    meta: [
      { title: "Green Points Rewards — WasteWise" },
      { name: "description", content: "Civic recognition for verified waste reports and clean-ward participation." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RewardsPage,
});

const ledger = [
  { id: "RWD-441", reason: "Report RPT-1042 verified", points: 60, date: "2026-08-17" },
  { id: "RWD-438", reason: "Report RPT-1039 resolved", points: 40, date: "2026-08-16" },
  { id: "RWD-431", reason: "Report RPT-1031 resolved", points: 35, date: "2026-08-15" },
  { id: "RWD-420", reason: "Ward clean-up participation", points: 120, date: "2026-08-11" },
];

function RewardsPage() {
  return (
    <RoleGuard allow={["citizen", "admin"]}>
      <PageHeading
        eyebrow="Citizen rewards"
        title="Green Points"
        subtitle="Recognition for citizens who keep the city's waste data — and streets — clean."
        action={<DemoTag />}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Green Points" value={1240} tone="eco" icon={Gift} demo />
        <KpiCard label="Verified Reports" value={12} tone="cyan" icon={Recycle} demo />
        <KpiCard label="Ward Rank" value={14} prefix="#" tone="warn" icon={Users} demo hint="Out of 8,420 citizens" />
        <KpiCard label="Waste Diverted" value={186} suffix=" kg" tone="violet" icon={Leaf} demo />
      </div>

      <div className="mt-4 space-y-4">
        <Panel>
          <PanelHeading title="Tier progress" subtitle="Earn points for every verified report" />
          <RewardsProgress />
        </Panel>

        <Panel>
          <PanelHeading title="Points ledger" subtitle="rewards table · PostgreSQL" />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  {["Reward ID", "Reason", "Points", "Date"].map((h) => (
                    <th key={h} className="pb-2 label-eyebrow font-normal">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ledger.map((l) => (
                  <tr key={l.id} className="border-b border-border/60 last:border-0">
                    <td className="py-2.5 font-mono text-xs">{l.id}</td>
                    <td className="py-2.5">{l.reason}</td>
                    <td className="py-2.5 font-semibold text-eco">+{l.points}</td>
                    <td className="py-2.5 text-muted-foreground">{l.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </RoleGuard>
  );
}
