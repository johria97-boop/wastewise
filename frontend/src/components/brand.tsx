import { Link } from "@tanstack/react-router";
import { Recycle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function Logo({ to = "/", compact = false }: { to?: string; compact?: boolean }) {
  return (
    <Link to={to} className="group flex items-center gap-2.5">
      <span className="relative grid size-9 place-items-center rounded-xl bg-surface-2 glow-ring">
        <Recycle className="size-4.5 text-cyan" strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight">
          WASTE<span className="text-cyan">WISE</span>
        </span>
      )}
    </Link>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string | undefined }) {
  return <p className={cn("label-eyebrow", className)}>{children}</p>;
}

export function DemoTag({ live = false }: { live?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] tracking-widest uppercase",
        live
          ? "border-eco/40 bg-eco/10 text-eco"
          : "border-border bg-muted text-muted-foreground",
      )}
    >
      {live && <span className="size-1.5 animate-pulse rounded-full bg-eco" />}
      {live ? "Live" : "Demo data"}
    </span>
  );
}

export function StatusDot({ tone = "eco" }: { tone?: "eco" | "warn" | "critical" | "muted" }) {
  const map = {
    eco: "bg-eco",
    warn: "bg-warn",
    critical: "bg-critical",
    muted: "bg-muted-foreground",
  } as const;
  return (
    <span className="relative flex size-2">
      <span className={cn("absolute inline-flex size-2 animate-ping rounded-full opacity-60", map[tone])} />
      <span className={cn("relative inline-flex size-2 rounded-full", map[tone])} />
    </span>
  );
}

export function Panel({
  children,
  className,
  glow = false,
}: {
  children: ReactNode;
  className?: string | undefined;
  glow?: boolean | undefined;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl glass p-5 transition-colors",
        glow && "glow-ring",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function PanelHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string | undefined;
  action?: ReactNode | undefined;
}) {
  return (
    <header className="mb-4 flex items-start justify-between gap-4">
      <div>
        <h3 className="font-display text-base font-semibold">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function PageHeading({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string | undefined;
  title: string;
  subtitle?: string | undefined;
  action?: ReactNode | undefined;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4 animate-rise">
      <div>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}
