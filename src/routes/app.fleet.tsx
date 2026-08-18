import { createFileRoute } from "@tanstack/react-router";
import { RoleGuard } from "@/components/dashboard-shell";
import { FleetDashboard } from "@/components/dashboards/fleet";

export const Route = createFileRoute("/app/fleet")({
  head: () => ({
    meta: [
      { title: "Fleet Operations — WasteWise" },
      { name: "description", content: "Optimized collection routes, task priority and vehicle telemetry." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <RoleGuard allow={["authority", "fleet", "admin"]}>
      <FleetDashboard />
    </RoleGuard>
  ),
});
