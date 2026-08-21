import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Brain,
  Camera,
  Cpu,
  Database,
  Gift,
  Leaf,
  MapPinned,
  Radio,
  Recycle,
  Route as RouteIcon,
  Scale,
  Server,
  Siren,
  Trash2,
  Truck,
  Users,
  Wifi,
} from "lucide-react";
import { DemoTag, Eyebrow, Logo, Panel } from "@/components/brand";
import { FlowChain } from "@/components/flow";
import { HeroVisual } from "@/components/hero-visual";
import { KpiCard } from "@/components/kpi-card";
import { LandingNav } from "@/components/landing-nav";
import { useAuth, type Role } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "WasteWise — Predict Waste. Prevent Overflow." },
      {
        name: "description",
        content:
          "An AI + IoT smart waste ecosystem: automatic segregation, predictive fill analysis, GSM alerts, optimized collection routes and citizen participation.",
      },
      { property: "og:title", content: "WasteWise — Predict Waste. Prevent Overflow." },
      {
        property: "og:description",
        content:
          "Smart bins, AI prediction, GSM alerts, fleet optimization and a waste digital twin in one smart-city platform.",
      },
    ],
  }),
  component: Landing,
});

const roleDemos: { role: Role; label: string }[] = [
  { role: "citizen", label: "Citizen Demo" },
  { role: "authority", label: "Authority Demo" },
  { role: "fleet", label: "Fleet Demo" },
  { role: "admin", label: "Admin Demo" },
];

const workflow = [
  { label: "Waste", icon: Trash2 },
  { label: "Camera", icon: Camera },
  { label: "AI Classification", icon: Brain },
  { label: "Correct Bin", icon: Recycle },
  { label: "IoT Monitoring", icon: Wifi },
  { label: "Prediction", icon: BarChart3 },
  { label: "GSM Alert", icon: Radio },
  { label: "Priority", icon: Siren },
  { label: "Route", icon: RouteIcon },
  { label: "Fleet", icon: Truck },
  { label: "Digital Twin", icon: Cpu },
  { label: "Analytics", icon: BarChart3 },
];

const features = [
  {
    icon: Brain,
    title: "AI Waste Classification",
    body: "A camera feeds a Python computer-vision model that separates biodegradable from non-biodegradable waste before it ever enters the stream.",
    tone: "text-cyan",
  },
  {
    icon: Recycle,
    title: "Automatic Segregation",
    body: "The ESP32 drives a servo mechanism that drops each item into the correct green or blue chamber — no manual sorting.",
    tone: "text-eco",
  },
  {
    icon: Wifi,
    title: "IoT Fill Monitoring",
    body: "Ultrasonic sensors publish live fill levels over MQTT so every bin in the city reports its own state continuously.",
    tone: "text-cyan",
  },
  {
    icon: BarChart3,
    title: "Predictive Overflow Analysis",
    body: "Machine-learning models forecast fill curves hours ahead, turning reactive pickups into scheduled prevention.",
    tone: "text-violet",
  },
  {
    icon: Radio,
    title: "GSM Critical Alerts",
    body: "When a bin crosses the critical threshold the ESP32 triggers the GSM module and an SMS reaches the authority instantly — an implemented core component.",
    tone: "text-warn",
  },
  {
    icon: RouteIcon,
    title: "Dynamic Priority & Routing",
    body: "Collection priority recalculates from fill, prediction, location and fleet availability, then routes are optimized per vehicle.",
    tone: "text-cyan",
  },
  {
    icon: Users,
    title: "Citizen Reporting & Rewards",
    body: "Residents report overflow or illegal dumping with photo and location, track resolution and earn Green Points.",
    tone: "text-eco",
  },
  {
    icon: Cpu,
    title: "Waste Digital Twin",
    body: "Bins, fleet, routes, reports and recycling facilities converge into one live digital model of the city's waste system.",
    tone: "text-violet",
  },
];

const stack = [
  { group: "Frontend", items: ["React.js", "React Router", "HTML5 / CSS3"], icon: Leaf },
  { group: "Backend", items: ["Node.js", "Express.js", "REST APIs"], icon: Server },
  { group: "AI / ML", items: ["Python", "Computer Vision", "Prediction Models"], icon: Brain },
  { group: "Database", items: ["PostgreSQL"], icon: Database },
  { group: "Real-time", items: ["MQTT", "Mosquitto"], icon: Wifi },
  { group: "Communication", items: ["GSM Module", "SMS Alerts"], icon: Radio },
  { group: "IoT Hardware", items: ["ESP32 / NodeMCU", "Ultrasonic", "Camera", "Servo"], icon: Cpu },
  { group: "Visualization", items: ["Recharts", "Interactive City Map"], icon: MapPinned },
];

const impact = [
  { icon: Siren, title: "Overflow incidents down", value: "78%", body: "Predicted pickups replace complaint-driven pickups." },
  { icon: Truck, title: "Fleet distance saved", value: "34%", body: "Optimized routes vs. fixed daily routes." },
  { icon: Recycle, title: "Recycling rate", value: "63%", body: "Cleaner streams from automatic segregation." },
  { icon: Users, title: "Citizens participating", value: "8.4K", body: "Reports, tracking and Green Point rewards." },
];

const future = [
  { title: "Solar-powered bin nodes", body: "Energy-independent ESP32 units with deep-sleep duty cycles for city-wide rollout." },
  { title: "Weight & odour sensing", body: "Load cells and gas sensors add mass and decomposition signals to the prediction model." },
  { title: "Autonomous collection", body: "Route plans exported directly to semi-autonomous municipal vehicles." },
  { title: "Ward-level carbon ledger", body: "Convert diverted waste tonnage into auditable emission-reduction reporting." },
];

function Landing() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const enterDemo = async (role: Role) => {
    await login(role);
    navigate({ to: "/app/overview" });
  };

  return (
    <div className="min-h-screen bg-background">
      <LandingNav />

      {/* HERO */}
      <section id="home" className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 grid-bg animate-grid opacity-70" aria-hidden />
        <div className="pointer-events-none absolute inset-0 hero-wash" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="animate-rise">
            <Eyebrow>Smart Waste Management Ecosystem</Eyebrow>
            <h1 className="mt-5 font-display text-4xl leading-[1.05] font-bold sm:text-5xl lg:text-6xl">
              Predict Waste.
              <br />
              Prevent Overflow.
              <br />
              <span className="text-gradient">Build Cleaner Cities.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base text-muted-foreground">
              An AI-powered ecosystem that connects smart bins, predictive intelligence, GSM alerts,
              optimized collection and citizens into one intelligent waste-management platform.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => enterDemo("authority")}
                className="group inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Explore Live Demo
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-5 py-3 text-sm font-semibold transition-colors hover:border-cyan/50"
              >
                How It Works
                <ArrowRight className="size-4" />
              </a>
            </div>

            <div className="mt-6">
              <Eyebrow>One platform. Four perspectives.</Eyebrow>
              <div className="mt-3 flex flex-wrap gap-2">
                {roleDemos.map((r) => (
                  <button
                    key={r.role}
                    onClick={() => enterDemo(r.role)}
                    className="rounded-full border border-border bg-surface-2 px-4 py-2 text-xs font-medium text-muted-foreground transition-all hover:-translate-y-0.5 hover:border-cyan/50 hover:text-foreground"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="animate-rise [animation-delay:120ms]">
            <HeroVisual />
          </div>
        </div>

        {/* HERO KPIs */}
        <div className="relative mx-auto grid max-w-7xl gap-4 px-4 pb-16 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Smart Bins" value={128} suffix="+" tone="cyan" icon={Trash2} demo hint="Deployed nodes" />
          <KpiCard label="Waste Monitored" value={4.8} decimals={1} suffix="K kg" tone="eco" icon={Scale} demo hint="Last 7 days" />
          <KpiCard label="Predicted Risks" value={37} tone="warn" icon={Siren} demo hint="Overflow forecasts" />
          <KpiCard label="Active Collections" value={12} tone="violet" icon={Truck} demo hint="In progress now" />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold sm:text-4xl">
            From reactive collection to predictive waste management.
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
            Every item of waste travels through one continuous intelligence loop — sensing at the bin,
            reasoning in the cloud, acting on the street.
          </p>

          <div className="mt-8 rounded-2xl glass p-6">
            <FlowChain steps={workflow} />
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Sense",
                body: "Ultrasonic sensors and a camera at each bin stream fill level and waste imagery over MQTT to the Node.js backend.",
              },
              {
                step: "02",
                title: "Understand & Predict",
                body: "Python models classify waste, learn each bin's fill curve and forecast the exact hour overflow becomes likely.",
              },
              {
                step: "03",
                title: "Alert & Act",
                body: "Critical bins trigger a GSM SMS to the authority, re-rank collection priority and reroute the nearest vehicle.",
              },
            ].map((s) => (
              <Panel key={s.step}>
                <span className="font-mono text-xs text-cyan">{s.step}</span>
                <h3 className="mt-2 font-display text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
              </Panel>
            ))}
          </div>

          <Panel className="mt-6 border-warn/30" glow>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <Eyebrow>GSM critical path — implemented</Eyebrow>
                <p className="mt-2 text-sm text-muted-foreground">
                  Critical fill detected at the bin escalates to a human in under a minute.
                </p>
              </div>
              <FlowChain
                size="sm"
                steps={[
                  { label: "Critical Fill", icon: Siren },
                  { label: "ESP32", icon: Cpu },
                  { label: "GSM Module", icon: Radio },
                  { label: "SMS", icon: Radio },
                  { label: "Authority", icon: Users },
                ]}
              />
            </div>
          </Panel>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="border-t border-border bg-surface-2/40">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <Eyebrow>Features</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            Turning waste data into real-world action.
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <Panel key={f.title} className="hover:-translate-y-0.5 hover:glow-ring">
                <f.icon className={`size-5 ${f.tone}`} />
                <h3 className="mt-3 font-display text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
              </Panel>
            ))}
          </div>
        </div>
      </section>

      {/* TECHNOLOGY */}
      <section id="technology" className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <Eyebrow>Technology</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">The stack behind the city.</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stack.map((s) => (
              <Panel key={s.group}>
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-lg bg-cyan/10 text-cyan">
                    <s.icon className="size-4" />
                  </span>
                  <p className="label-eyebrow">{s.group}</p>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {s.items.map((i) => (
                    <span
                      key={i}
                      className="rounded-lg border border-border bg-surface-2 px-2 py-1 font-mono text-[11px]"
                    >
                      {i}
                    </span>
                  ))}
                </div>
              </Panel>
            ))}
          </div>

          <div className="mt-6 rounded-2xl glass p-6 text-center">
            <p className="font-display text-lg font-bold tracking-tight sm:text-2xl">
              <span className="text-cyan">SENSE</span> → UNDERSTAND → <span className="text-violet">PREDICT</span> →
              ALERT → <span className="text-eco">OPTIMIZE</span> → ACT
            </p>
          </div>
        </div>
      </section>

      {/* IMPACT */}
      <section id="impact" className="border-t border-border bg-surface-2/40">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>Impact</Eyebrow>
              <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Predict before overflow.</h2>
            </div>
            <DemoTag />
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {impact.map((i) => (
              <Panel key={i.title}>
                <i.icon className="size-5 text-eco" />
                <p className="mt-3 font-display text-3xl font-bold text-gradient">{i.value}</p>
                <h3 className="mt-1 text-sm font-semibold">{i.title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{i.body}</p>
              </Panel>
            ))}
          </div>
        </div>
      </section>

      {/* FUTURE SCOPE */}
      <section id="future" className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <Eyebrow>Future scope</Eyebrow>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Where the ecosystem goes next.</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {future.map((f) => (
              <Panel key={f.title}>
                <h3 className="font-display text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
              </Panel>
            ))}
          </div>

          <div className="mt-10 overflow-hidden rounded-3xl glass p-8 text-center glow-ring">
            <Eyebrow>Sense. Understand. Predict. Act.</Eyebrow>
            <h3 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
              Step inside the command center.
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
              Four role-based workspaces — citizen, authority, fleet and admin — running on the same live
              waste intelligence.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => enterDemo("authority")}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Continue as Demo
                <ArrowRight className="size-4" />
              </button>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface-2 px-5 py-3 text-sm font-semibold hover:border-cyan/50"
              >
                Choose a role
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8">
          <Logo />
          <p className="text-xs text-muted-foreground">
            WasteWise — AI + IoT smart waste command center. Demo data shown throughout.
          </p>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Gift className="size-3.5 text-eco" /> Citizen rewards, not currency.
          </span>
        </div>
      </footer>
    </div>
  );
}
