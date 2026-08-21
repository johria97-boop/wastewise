import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bell, Radio, Siren, Truck, Users, Wifi } from "lucide-react";
import { api } from "@/lib/api";
import type { Notification } from "@/lib/mock-data";
import { DemoTag, PageHeading, Panel } from "@/components/brand";
import { EmptyState, ErrorState, LoadingState } from "@/components/states";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — WasteWise" },
      { name: "description", content: "GSM alerts, prediction warnings, citizen reports and collection assignments." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NotificationsPage,
});

const typeIcon: Record<Notification["type"], typeof Bell> = {
  "GSM Alert": Radio,
  "Citizen Report": Users,
  "Prediction Alert": Siren,
  "Collection Assignment": Truck,
  "System Alert": Wifi,
};

const severityTone: Record<Notification["severity"], string> = {
  critical: "border-critical/40 bg-critical/5",
  warning: "border-warn/40 bg-warn/5",
  info: "border-border bg-surface-2",
};

const severityText: Record<Notification["severity"], string> = {
  critical: "text-critical",
  warning: "text-warn",
  info: "text-cyan",
};

const filters = ["All", "GSM Alert", "Prediction Alert", "Citizen Report", "Collection Assignment", "System Alert"] as const;

function NotificationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const alerts = useQuery({ queryKey: ["alerts"], queryFn: api.getAlerts });
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");

  useEffect(() => {
    if (user?.role === "citizen") {
      navigate({ to: "/app/overview" });
    }
  }, [user, navigate]);

  if (user?.role === "citizen") return null;

  const rows = (alerts.data ?? []).filter((n) => filter === "All" || n.type === filter);

  return (
    <>
      <PageHeading
        eyebrow="Notification center"
        title="Alerts & Activity"
        subtitle="Critical conditions escalate through GSM SMS the moment a bin crosses its threshold."
        action={<DemoTag live />}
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
        {alerts.isLoading ? (
          <LoadingState label="Streaming notifications…" />
        ) : alerts.isError ? (
          <ErrorState onRetry={() => alerts.refetch()} />
        ) : rows.length === 0 ? (
          <EmptyState title="No notifications" description="You're all caught up for this category." />
        ) : (
          <ul className="space-y-2">
            {rows.map((n) => {
              const Icon = typeIcon[n.type];
              return (
                <li key={n.id} className={cn("flex gap-3 rounded-2xl border p-4", severityTone[n.severity])}>
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl bg-background/50", severityText[n.severity])}>
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cn("text-[10px] font-semibold uppercase tracking-wider", severityText[n.severity])}>
                        {n.type}
                      </span>
                      {!n.read && <span className="size-1.5 rounded-full bg-cyan" />}
                      <span className="ml-auto text-[11px] text-muted-foreground">{n.time}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold">{n.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </>
  );
}
