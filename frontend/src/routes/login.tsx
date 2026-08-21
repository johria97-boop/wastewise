import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Brain,
  Building2,
  Camera,
  Cpu,
  Database,
  Chrome,
  Radio,
  Route as RouteIcon,
  Server,
  Settings2,
  Trash2,
  Truck,
  User,
  Wifi,
} from "lucide-react";
import { toast } from "sonner";
import { Eyebrow, Logo, Panel } from "@/components/brand";
import { FlowChain } from "@/components/flow";
import { useAuth, type Role } from "@/lib/auth";
import { isEmailAllowedForRole, roleRestrictionMessage } from "@/lib/auth-policy";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — WasteWise Smart Waste Ecosystem" },
      {
        name: "description",
        content:
          "Access the WasteWise ecosystem as a citizen, authority, fleet operator or admin — AI segregation, predictive monitoring, GSM alerts and smart routing.",
      },
      { property: "og:title", content: "Sign in — WasteWise" },
      {
        property: "og:description",
        content: "Four role-based workspaces on one AI + IoT smart waste platform.",
      },
    ],
  }),
  component: LoginPage,
});

const roles: { role: Role; icon: typeof User; title: string; perks: string[] }[] = [
  { role: "citizen", icon: User, title: "Citizen", perks: ["Report waste", "Track complaints", "Earn rewards"] },
  { role: "authority", icon: Building2, title: "Authority", perks: ["Monitor bins", "Receive alerts", "Assign tasks"] },
  { role: "fleet", icon: Truck, title: "Fleet Operator", perks: ["Manage routes", "Complete collections", "Track vehicles"] },
  { role: "admin", icon: Settings2, title: "Admin", perks: ["Manage ecosystem", "View analytics", "Monitor health"] },
];

const highlights = [
  { icon: Camera, title: "AI Segregation", body: "Camera + ML classifies waste at the bin." },
  { icon: Wifi, title: "Predictive Monitoring", body: "Predicts future fill and overflow risk." },
  { icon: Radio, title: "GSM Alerts", body: "Critical conditions trigger SMS alerts." },
  { icon: RouteIcon, title: "Smart Routing", body: "Prioritizes bins and optimizes collection routes." },
];

const tech = [
  { group: "Frontend", items: ["React.js"], icon: Cpu },
  { group: "Backend", items: ["Node.js", "Express.js"], icon: Server },
  { group: "AI / ML", items: ["Python"], icon: Brain },
  { group: "Database", items: ["PostgreSQL"], icon: Database },
  { group: "Real-time", items: ["MQTT", "Mosquitto"], icon: Wifi },
  { group: "Communication", items: ["GSM"], icon: Radio },
  { group: "IoT", items: ["ESP32"], icon: Cpu },
  { group: "Visualization", items: ["Recharts", "City Map"], icon: RouteIcon },
];

const selfServiceRoles: Role[] = ["citizen", "fleet"];

function LoginPage() {
  const { user, ready, login, signUp, googleSignIn } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("authority");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showSignUp, setShowSignUp] = useState(false);
  const [signUpRole, setSignUpRole] = useState<Role>("citizen");
  const [signUpEmail, setSignUpEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (ready && user) {
      navigate({ to: "/app/overview" });
    }
  }, [navigate, ready, user]);

  const go = async (selected: Role, mail?: string, pass?: string) => {
    const user = await login(selected, mail, pass);
    toast.success(`Signed in as ${user.name}`, { description: "Role-protected workspace loaded." });
    navigate({ to: "/app/overview" });
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Enter your email and password", {
        description: "Or use Continue as Demo for instant access.",
      });
      return;
    }
    if (!isEmailAllowedForRole(role, email)) {
      toast.error("Email not allowed for selected role", { description: roleRestrictionMessage(role) });
      return;
    }

    setIsSubmitting(true);
    try {
      await go(role, email, password);
    } catch {
      toast.error("Login failed", { description: "Check your Supabase credentials and try again." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSignUp = async () => {
    if (!signUpEmail.trim() || !signUpPassword.trim()) {
      toast.error("Enter your email and password first.");
      return;
    }
    if (!isEmailAllowedForRole(signUpRole, signUpEmail)) {
      toast.error("Email not allowed for selected role", { description: roleRestrictionMessage(signUpRole) });
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await signUp(signUpRole, signUpEmail, signUpPassword);
      toast.success(`Account ready for ${user.name}`, {
        description: "If email confirmation is enabled, confirm your inbox before logging in.",
      });
      navigate({ to: "/app/overview" });
    } catch (err) {
      toast.error("Sign up failed", {
        description: err instanceof Error ? err.message : "Check Supabase Auth settings and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const onGoogleSignIn = async (selectedRole: Role) => {
    setIsSubmitting(true);
    try {
      await googleSignIn(selectedRole);
    } catch (err) {
      setIsSubmitting(false);
      toast.error("Google sign in failed", {
        description: err instanceof Error ? err.message : "Check Supabase Google provider settings.",
      });
    }
  };

  const openSignUp = () => {
    setSignUpRole(selfServiceRoles.includes(role) ? role : "citizen");
    setShowSignUp(true);
  };

  return (
    <div className="relative min-h-screen bg-background">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-70" aria-hidden />
      <div className="pointer-events-none absolute inset-0 hero-wash" aria-hidden />

      <div className="relative mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Logo />
        <div className="flex items-center gap-2">
          <Link to="/" className="rounded-xl border border-border px-3.5 py-1.5 text-sm hover:border-cyan/50">
            Back to site
          </Link>
        </div>
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-8 px-4 pb-14 lg:grid-cols-[1.25fr_1fr]">
        {/* LEFT — project introduction */}
        <div className="animate-rise">
          <Eyebrow>Smart Waste Management</Eyebrow>
          <h1 className="mt-4 font-display text-4xl leading-tight font-bold sm:text-5xl">
            Waste Management
            <br />
            <span className="text-gradient">That Thinks Ahead.</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm text-muted-foreground">
            From automatic segregation to predictive collection — one connected ecosystem for smarter cities.
          </p>

          <div className="mt-6 rounded-2xl glass p-4">
            <FlowChain
              size="sm"
              steps={[
                { label: "Waste", icon: Trash2 },
                { label: "AI", icon: Brain },
                { label: "IoT", icon: Wifi },
                { label: "Predict", icon: Cpu },
                { label: "GSM", icon: Radio },
                { label: "Fleet", icon: Truck },
                { label: "City", icon: Building2 },
              ]}
            />
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {highlights.map((h) => (
              <Panel key={h.title} className="p-4">
                <h.icon className="size-4 text-cyan" />
                <h3 className="mt-2 font-display text-sm font-semibold uppercase tracking-wide">{h.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{h.body}</p>
              </Panel>
            ))}
          </div>

          <div className="mt-6">
            <Eyebrow>Powered by</Eyebrow>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {tech.map((t) => (
                <div key={t.group} className="rounded-xl border border-border bg-surface-2 p-3 transition-colors hover:border-cyan/40">
                  <div className="flex items-center gap-1.5">
                    <t.icon className="size-3.5 text-eco" />
                    <span className="label-eyebrow text-[9px]">{t.group}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {t.items.map((i) => (
                      <span key={i} className="rounded-md bg-cyan/10 px-1.5 py-0.5 font-mono text-[10px] text-cyan">
                        {i}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-2xl glass p-4 text-center">
            <p className="font-display text-sm font-bold tracking-tight sm:text-base">
              SENSE → UNDERSTAND → <span className="text-violet">PREDICT</span> → ALERT →{" "}
              <span className="text-eco">OPTIMIZE</span> → ACT
            </p>
          </div>
        </div>

        {/* RIGHT — login card */}
        <div className="animate-rise [animation-delay:100ms]">
          <div className="rounded-3xl glass p-6 glow-ring lg:sticky lg:top-6">
            <h2 className="font-display text-2xl font-bold">Welcome Back</h2>
            <p className="mt-1 text-sm text-muted-foreground">Access your WasteWise ecosystem.</p>

            <fieldset className="mt-5">
              <legend className="label-eyebrow mb-2">Select your role</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {roles.map((r) => {
                  const active = role === r.role;
                  return (
                    <button
                      key={r.role}
                      type="button"
                      onClick={() => setRole(r.role)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-2xl border p-3 text-left transition-all hover:-translate-y-0.5",
                        active
                          ? "border-cyan/60 bg-cyan/5 glow-ring"
                          : "border-border bg-surface-2 hover:border-cyan/40",
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <r.icon className={cn("size-4", active ? "text-cyan" : "text-muted-foreground")} />
                        <span className="text-xs font-semibold uppercase tracking-wide">{r.title}</span>
                      </div>
                      <ul className="mt-2 space-y-0.5">
                        {r.perks.map((p) => (
                          <li key={p} className="text-[11px] text-muted-foreground">
                            {p}
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <form onSubmit={onSubmit} className="mt-5 space-y-3">
              <div>
                <label htmlFor="identifier" className="label-eyebrow">
                  Email / Phone
                </label>
                <input
                  id="identifier"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={role === "authority" || role === "admin" ? "approved@city.gov" : "you@gmail.com"}
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-cyan/60"
                />
              </div>
              <div>
                <label htmlFor="password" className="label-eyebrow">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-xl border border-border bg-surface-2 px-3 py-2.5 text-sm outline-none focus:border-cyan/60"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-muted-foreground">
                  <input type="checkbox" className="size-3.5 accent-[var(--cyan)]" defaultChecked />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => toast("Password reset link sent to your registered address.")}
                  className="text-cyan hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                {isSubmitting ? "Please wait..." : "Login"}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </form>

            <button
              onClick={() => void go(role)}
              disabled={isSubmitting}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface-2 px-4 py-3 text-sm font-semibold transition-colors hover:border-cyan/50"
            >
              Continue as Demo
              <ArrowRight className="size-4" />
            </button>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              Don't have an account?{" "}
              <button type="button" onClick={openSignUp} className="font-semibold text-cyan hover:underline">
                Create Account
              </button>
            </p>

            {showSignUp ? (
              <div className="mt-4 rounded-2xl border border-border bg-surface-2 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-bold">Create account</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Self-service signup is available for citizens and fleet operators.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSignUp(false)}
                    className="rounded-lg border border-border px-2.5 py-1 text-xs hover:border-cyan/50"
                  >
                    Close
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  {selfServiceRoles.map((item) => {
                    const active = signUpRole === item;
                    const Icon = item === "citizen" ? User : Truck;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSignUpRole(item)}
                        aria-pressed={active}
                        className={cn(
                          "inline-flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold uppercase tracking-wide transition-colors",
                          active ? "border-cyan/60 bg-cyan/10 text-cyan" : "border-border bg-background hover:border-cyan/50",
                        )}
                      >
                        <Icon className="size-3.5" />
                        {item === "citizen" ? "Citizen" : "Fleet"}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 space-y-3">
                  <div>
                    <label htmlFor="signup-email" className="label-eyebrow">
                      Email
                    </label>
                    <input
                      id="signup-email"
                      value={signUpEmail}
                      onChange={(e) => setSignUpEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-cyan/60"
                    />
                  </div>
                  <div>
                    <label htmlFor="signup-password" className="label-eyebrow">
                      Password
                    </label>
                    <input
                      id="signup-password"
                      type="password"
                      value={signUpPassword}
                      onChange={(e) => setSignUpPassword(e.target.value)}
                      placeholder="Create a password"
                      className="mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-cyan/60"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => void onSignUp()}
                    disabled={isSubmitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    {isSubmitting ? "Please wait..." : "Create with email"}
                    <ArrowRight className="size-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => void onGoogleSignIn(signUpRole)}
                    disabled={isSubmitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-3 text-sm font-semibold transition-colors hover:border-cyan/50"
                  >
                    <Chrome className="size-4" />
                    Continue with Google
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
