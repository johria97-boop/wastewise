import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import type { CitizenReport } from "@/lib/mock-data";
import { DemoTag, PageHeading, Panel } from "@/components/brand";
import { RoleGuard } from "@/components/dashboard-shell";
import { CitizenDashboard, statusTone } from "@/components/dashboards/citizen";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/reports")({
  head: () => ({
    meta: [
      { title: "Waste Reports — WasteWise" },
      { name: "description", content: "Citizen waste reports with triage, assignment and resolution tracking." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ReportsPage,
});

const filters = ["All", "Pending", "Assigned", "In Progress", "Resolved"] as const;

const priorityTone: Record<CitizenReport["priority"], string> = {
  critical: "border-critical/40 bg-critical/10 text-critical",
  high: "border-warn/40 bg-warn/10 text-warn",
  medium: "border-cyan/40 bg-cyan/10 text-cyan",
  low: "border-border bg-muted text-muted-foreground",
};

function ReportsPage() {
  const { user } = useAuth();
  const reportsQuery = useQuery({ queryKey: ["reports"], queryFn: api.getReports });
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [overrides, setOverrides] = useState<Record<string, CitizenReport["status"]>>({});

  if (user?.role === "citizen") return <CitizenDashboard />;

  const all = (reportsQuery.data ?? []).map((r) => ({ ...r, status: overrides[r.id] ?? r.status }));
  const rows = all.filter((r) => {
    if (filter === "All") return true;
    if (filter === "Pending") return r.status === "Submitted" || r.status === "Under Review";
    return r.status === filter;
  });

  const setStatus = (r: CitizenReport, status: CitizenReport["status"]) => {
    setOverrides((p) => ({ ...p, [r.id]: status }));
    void api.updateReport(r.id, { status });
    toast.success(`${r.id} → ${status}`, {
      description: status === "Assigned" ? "Fleet Team A notified" : "Citizen notified of the update",
    });
  };

  return (
    <RoleGuard allow={["authority", "admin", "citizen"]}>
      <PageHeading
        eyebrow="Report management"
        title="Waste Reports"
        subtitle="Citizen report → authority review → fleet assignment → collection → resolution → reward."
        action={<DemoTag />}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              filter === f
                ? "border-cyan/60 bg-cyan/10 text-cyan"
                : "border-border bg-surface-2 text-muted-foreground hover:text-foreground",
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <Panel>
        {reportsQuery.isLoading ? (
          <LoadingState label="Loading citizen reports…" />
        ) : reportsQuery.isError ? (
          <ErrorState onRetry={() => reportsQuery.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No reports in this state" description="Switch filters to review other reports." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  {["Report ID", "Citizen", "Image", "Location", "Issue", "Priority", "Status", "Assigned Team", "Date", "Actions"].map(
                    (h) => (
                      <th key={h} className="pb-2 label-eyebrow font-normal">
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-border/60 last:border-0">
                    <td className="py-3 font-mono text-xs">{r.id}</td>
                    <td className="py-3">{r.citizen}</td>
                    <td className="py-3">
                      <span className="grid size-8 place-items-center rounded-lg border border-border bg-surface-2">
                        <ImageIcon className="size-3.5 text-muted-foreground" />
                      </span>
                    </td>
                    <td className="py-3 text-muted-foreground">{r.location}</td>
                    <td className="py-3">{r.issue}</td>
                    <td className="py-3">
                      <span className={cn("rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider", priorityTone[r.priority])}>
                        {r.priority}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={cn("rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider", statusTone[r.status])}>
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 text-muted-foreground">{r.team}</td>
                    <td className="py-3 text-muted-foreground">{r.date}</td>
                    <td className="py-3">
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => toast(r.id, { description: `${r.issue} · ${r.location}` })}
                          className="rounded-lg border border-border px-2 py-1 text-[11px] hover:border-cyan/50"
                        >
                          View
                        </button>
                        <button
                          onClick={() => setStatus(r, "Assigned")}
                          className="rounded-lg border border-border px-2 py-1 text-[11px] hover:border-violet/50"
                        >
                          Assign
                        </button>
                        <button
                          onClick={() => setStatus(r, "Resolved")}
                          className="rounded-lg border border-border px-2 py-1 text-[11px] hover:border-eco/50"
                        >
                          Resolve
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </RoleGuard>
  );
}
