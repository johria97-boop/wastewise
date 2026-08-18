import { Brain, Cpu, Factory, Radio, Trash2, Truck } from "lucide-react";
import { DemoTag, Eyebrow, StatusDot } from "./brand";

const nodes = [
  { id: "bins", label: "Smart Bins", icon: Trash2, x: 16, y: 24, tone: "text-eco" },
  { id: "ai", label: "AI Engine", icon: Brain, x: 50, y: 12, tone: "text-cyan" },
  { id: "gsm", label: "GSM Alerts", icon: Radio, x: 84, y: 26, tone: "text-warn" },
  { id: "twin", label: "Digital Twin", icon: Cpu, x: 50, y: 50, tone: "text-violet" },
  { id: "fleet", label: "Fleet", icon: Truck, x: 18, y: 74, tone: "text-cyan" },
  { id: "recycle", label: "Recycling", icon: Factory, x: 82, y: 76, tone: "text-eco" },
];

const links: [string, string][] = [
  ["bins", "ai"],
  ["ai", "gsm"],
  ["ai", "twin"],
  ["bins", "twin"],
  ["gsm", "twin"],
  ["twin", "fleet"],
  ["twin", "recycle"],
  ["fleet", "recycle"],
];

const stats = [
  { label: "Smart Bins", value: "128", tone: "text-cyan" },
  { label: "Critical", value: "07", tone: "text-critical" },
  { label: "Active Fleet", value: "14", tone: "text-eco" },
  { label: "Citizen Reports", value: "23", tone: "text-warn" },
];

export function HeroVisual() {
  const pos = (id: string) => nodes.find((n) => n.id === id)!;

  return (
    <div className="relative overflow-hidden rounded-3xl glass p-5 glow-ring">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <StatusDot />
          <Eyebrow>Live ecosystem preview</Eyebrow>
        </div>
        <DemoTag />
      </header>

      <div className="relative mt-4 h-[300px] overflow-hidden rounded-2xl border border-border bg-surface-2 sm:h-[340px]">
        <div className="absolute inset-0 grid-bg-sm animate-grid opacity-70" />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
          {links.map(([a, b]) => {
            const p = pos(a);
            const q = pos(b);
            return (
              <g key={`${a}-${b}`}>
                <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="var(--cyan)" strokeWidth="0.35" opacity="0.25" />
                <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="var(--cyan)" strokeWidth="0.5" className="animate-flow" />
              </g>
            );
          })}
        </svg>

        {nodes.map((n, i) => (
          <div
            key={n.id}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 animate-rise"
            style={{ left: `${n.x}%`, top: `${n.y}%`, animationDelay: `${i * 90}ms` }}
          >
            <span className="grid size-11 place-items-center rounded-2xl border border-border bg-popover/85 backdrop-blur glow-ring">
              <n.icon className={`size-5 ${n.tone}`} />
            </span>
            <span className="rounded-full bg-popover/80 px-2 py-0.5 text-[10px] font-medium backdrop-blur">
              {n.label}
            </span>
          </div>
        ))}

        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-border bg-popover/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground backdrop-blur">
          Smart City Command Center
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-surface-2 p-3">
            <p className="label-eyebrow text-[9px]">{s.label}</p>
            <p className={`mt-1 font-display text-2xl font-bold tabular-nums ${s.tone}`}>{s.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
