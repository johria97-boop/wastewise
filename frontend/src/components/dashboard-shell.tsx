import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  Bell,
  Brain,
  Cpu,
  Gauge,
  Gift,
  LayoutGrid,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldAlert,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useState, type ComponentType, type ReactNode } from "react";
import { ROLE_LABEL, useAuth, type Role } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { Logo, StatusDot } from "./brand";
import { LoadingState } from "./states";

type NavItem = {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  roles: Role[];
};

const NAV: NavItem[] = [
  { to: "/app/overview", label: "Overview", icon: LayoutGrid, roles: ["citizen", "authority", "fleet", "admin"] },
  { to: "/app/reports", label: "Report Waste", icon: ShieldAlert, roles: ["citizen", "authority", "admin"] },
  { to: "/app/bins", label: "Nearby Bins", icon: Trash2, roles: ["citizen", "authority", "fleet", "admin"] },
  { to: "/app/rewards", label: "Rewards", icon: Gift, roles: ["citizen", "admin"] },
  { to: "/app/settings", label: "Settings", icon: Settings, roles: ["citizen", "authority", "fleet", "admin"] },
  { to: "/app/ai", label: "AI Intelligence", icon: Brain, roles: ["authority", "admin"] },
  { to: "/app/twin", label: "Digital Twin", icon: Cpu, roles: ["authority", "fleet", "admin"] },
  { to: "/app/fleet", label: "Fleet", icon: Truck, roles: ["authority", "fleet", "admin"] },
  { to: "/app/analytics", label: "Analytics", icon: BarChart3, roles: ["authority", "admin"] },
  { to: "/app/notifications", label: "Notifications", icon: Bell, roles: ["authority", "fleet", "admin"] },
];

export function navFor(role: Role) {
  return NAV.filter((n) => n.roles.includes(role));
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, ready, logout } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <LoadingState label="Restoring your WasteWise session…" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-4">
        <div className="max-w-sm rounded-2xl glass p-8 text-center">
          <Gauge className="mx-auto size-6 text-cyan" />
          <h1 className="mt-3 font-display text-xl font-bold">Sign in required</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Dashboards are role-protected. Pick a role on the login screen to continue.
          </p>
          <Link
            to="/login"
            className="mt-5 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Go to login
          </Link>
        </div>
      </div>
    );
  }

  const items = navFor(user.role);

  const handleLogout = () => {
    logout();
    navigate({ to: "/login" });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="pointer-events-none fixed inset-0 grid-bg opacity-60" aria-hidden />
      <div className="relative flex min-h-screen">
        {/* Sidebar */}
        <aside
          className={cn(
            "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-sidebar-border bg-sidebar transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between px-4 py-4">
            <Logo />
            <button
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-sidebar-accent lg:hidden"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
            >
              <X className="size-4" />
            </button>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
            {items.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground glow-ring"
                      : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
                  )}
                >
                  <item.icon className={cn("size-4", active && "text-cyan")} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="space-y-3 border-t border-sidebar-border p-3">
            <div className="flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-3 py-2">
              <StatusDot />
              <div>
                <p className="text-[11px] font-semibold">All systems operational</p>
                <p className="text-[10px] text-muted-foreground">ESP32 · MQTT · GSM · AI</p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold">{user.name}</p>
                <p className="truncate text-[10px] text-muted-foreground">{ROLE_LABEL[user.role]}</p>
              </div>
              <button
                onClick={handleLogout}
                aria-label="Log out"
                className="rounded-lg border border-border p-1.5 text-muted-foreground hover:border-critical/50 hover:text-critical"
              >
                <LogOut className="size-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {open && (
          <div className="fixed inset-0 z-40 bg-background/70 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />
        )}

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/80 px-4 py-3 backdrop-blur">
            <button
              className="rounded-lg border border-border p-2 lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="size-4" />
            </button>
            <label className="relative hidden flex-1 items-center sm:flex">
              <Search className="absolute left-3 size-4 text-muted-foreground" />
              <span className="sr-only">Search bins, reports and vehicles</span>
              <input
                type="search"
                placeholder="Search bins, reports, vehicles…"
                className="w-full max-w-md rounded-xl border border-border bg-surface-2 py-2 pl-9 pr-3 text-sm outline-none placeholder:text-muted-foreground focus:border-cyan/50"
              />
            </label>
            <div className="ml-auto flex items-center gap-2">
              {user.role !== "citizen" && (
                <Link
                  to="/app/notifications"
                  aria-label="Notifications"
                  className="relative rounded-xl border border-border bg-surface-2 p-2 text-muted-foreground hover:text-foreground"
                >
                  <Bell className="size-4" />
                  <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-critical" />
                </Link>
              )}
              <span className="hidden items-center gap-2 rounded-xl border border-border bg-surface-2 px-2.5 py-1.5 sm:flex">
                <span className="grid size-6 place-items-center rounded-lg bg-cyan/15 text-[10px] font-bold text-cyan">
                  {user.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="text-xs font-medium">{ROLE_LABEL[user.role]}</span>
              </span>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}

export function RoleGuard({ allow, children }: { allow: Role[]; children: ReactNode }) {
  const { user } = useAuth();
  if (!user) return null;
  if (!allow.includes(user.role)) {
    return (
      <div className="rounded-2xl border border-warn/40 bg-warn/5 p-8 text-center">
        <ShieldAlert className="mx-auto size-6 text-warn" />
        <h2 className="mt-3 font-display text-lg font-bold">Access restricted</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          The {ROLE_LABEL[user.role]} role doesn't have permission for this workspace. Switch roles from
          the login screen to explore it.
        </p>
        <Link
          to="/app/overview"
          className="mt-4 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          Back to overview
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}
