import { useEffect, useRef, useState, type ComponentType } from "react";
import { cn } from "@/lib/utils";
import { DemoTag } from "./brand";

function useCountUp(target: number, run = true) {
  const [value, setValue] = useState(0);
  const raf = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!run) return;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(target * eased);
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [target, run]);

  return value;
}

export type KpiTone = "cyan" | "eco" | "warn" | "critical" | "violet";

const toneText: Record<KpiTone, string> = {
  cyan: "text-cyan",
  eco: "text-eco",
  warn: "text-warn",
  critical: "text-critical",
  violet: "text-violet",
};

const toneBg: Record<KpiTone, string> = {
  cyan: "bg-cyan/10 text-cyan",
  eco: "bg-eco/10 text-eco",
  warn: "bg-warn/15 text-warn",
  critical: "bg-critical/10 text-critical",
  violet: "bg-violet/10 text-violet",
};

export function KpiCard({
  label,
  value,
  suffix = "",
  prefix = "",
  decimals = 0,
  pad = 0,
  tone = "cyan",
  icon: Icon,
  hint,
  demo = false,
  live = false,
  className,
}: {
  label: string;
  value: number;
  suffix?: string | undefined;
  prefix?: string | undefined;
  decimals?: number | undefined;
  pad?: number | undefined;
  tone?: KpiTone | undefined;
  icon?: ComponentType<{ className?: string }> | undefined;
  hint?: string | undefined;
  demo?: boolean | undefined;
  live?: boolean | undefined;
  className?: string | undefined;
}) {
  const animated = useCountUp(value);
  const shown = animated.toFixed(decimals);
  const padded = pad ? shown.padStart(pad, "0") : shown;

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-2xl glass p-4 transition-all hover:-translate-y-0.5 hover:glow-ring",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="label-eyebrow">{label}</p>
        {Icon && (
          <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg", toneBg[tone])}>
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <p className={cn("mt-3 font-display text-3xl font-bold tabular-nums", toneText[tone])}>
        {prefix}
        {padded}
        <span className="text-xl">{suffix}</span>
      </p>
      <div className="mt-2 flex items-center justify-between gap-2">
        {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : <span />}
        {(demo || live) && <DemoTag live={live} />}
      </div>
    </article>
  );
}
