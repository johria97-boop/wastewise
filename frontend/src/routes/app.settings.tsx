import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LogOut, Radio, Sun } from "lucide-react";
import { toast } from "sonner";
import { DemoTag, PageHeading, Panel, PanelHeading } from "@/components/brand";
import { ROLE_LABEL, useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/settings")({
  head: () => ({
    meta: [
      { title: "Settings — WasteWise" },
      { name: "description", content: "Profile, appearance and alert preferences for your WasteWise workspace." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <PageHeading
        eyebrow="Settings"
        title="Workspace Preferences"
        subtitle="Appearance, alerting channels and session controls."
        action={<DemoTag />}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <PanelHeading title="Profile" subtitle="Stored in the users + roles tables" />
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between border-b border-border pb-1.5">
              <dt className="text-muted-foreground">Name</dt>
              <dd className="font-medium">{user?.name}</dd>
            </div>
            <div className="flex justify-between border-b border-border pb-1.5">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="font-medium">{user?.email}</dd>
            </div>
            <div className="flex justify-between border-b border-border pb-1.5">
              <dt className="text-muted-foreground">Role</dt>
              <dd className="font-medium">{user ? ROLE_LABEL[user.role] : "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Session</dt>
              <dd className="font-medium">{user?.demo ? "Demo access" : "Credentialed"}</dd>
            </div>
          </dl>
          <button
            onClick={() => {
              logout();
              navigate({ to: "/login" });
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:border-critical/50 hover:text-critical"
          >
            <LogOut className="size-4" /> Log out
          </button>
        </Panel>

        <Panel>
          <PanelHeading title="Appearance" subtitle="Current theme is fixed to light mode for the entire workspace" />
          <div className="rounded-2xl border border-border bg-surface-2 p-4">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-cyan/10 text-cyan">
                <Sun className="size-4" />
              </span>
              <div>
                <p className="text-sm font-semibold">Light mode is enabled</p>
                <p className="text-[11px] text-muted-foreground">Permanent theme for this application.</p>
              </div>
            </div>
          </div>
        </Panel>

        <Panel className="lg:col-span-2">
          <PanelHeading title="Alert channels" subtitle="GSM SMS is an implemented escalation path, not an optional add-on" />
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "GSM SMS", note: "Critical fill + overflow prediction", on: true },
              { label: "In-app notifications", note: "All alert categories", on: true },
              { label: "Daily digest", note: "Ward summary at 07:00", on: false },
            ].map((c) => (
              <button
                key={c.label}
                onClick={() => toast.success(`${c.label} preference updated`)}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-2 p-3 text-left hover:border-cyan/40"
              >
                <span>
                  <span className="flex items-center gap-2 text-sm font-semibold">
                    <Radio className="size-3.5 text-cyan" />
                    {c.label}
                  </span>
                  <span className="text-[11px] text-muted-foreground">{c.note}</span>
                </span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase",
                    c.on ? "bg-eco/15 text-eco" : "bg-muted text-muted-foreground",
                  )}
                >
                  {c.on ? "On" : "Off"}
                </span>
              </button>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
