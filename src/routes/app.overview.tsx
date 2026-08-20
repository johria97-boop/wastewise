import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { AuthorityDashboard } from "@/components/dashboards/authority";
import { CitizenDashboard } from "@/components/dashboards/citizen";
import { FleetDashboard } from "@/components/dashboards/fleet";
import { AdminDashboard } from "@/components/dashboards/admin";

export const Route = createFileRoute("/app/overview")({
  head: () => ({
    meta: [
      { title: "Overview — WasteWise" },
      { name: "description", content: "Role-based overview of the WasteWise smart waste ecosystem." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OverviewPage,
});

function OverviewPage() {
  const { user } = useAuth();
  if (!user) return null;

  switch (user.role) {
    case "citizen":
      return <CitizenDashboard />;
    case "fleet":
      return <FleetDashboard />;
    case "admin":
      return <AdminDashboard />;
    default:
      return <AuthorityDashboard />;
  }
}
