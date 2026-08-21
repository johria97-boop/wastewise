import { createFileRoute, Outlet } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard-shell";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "WasteWise Workspace" },
      { name: "description", content: "Role-based WasteWise dashboards for citizens, authorities, fleet and admins." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AppLayout,
});

function AppLayout() {
  return (
    <DashboardShell>
      <Outlet />
    </DashboardShell>
  );
}
