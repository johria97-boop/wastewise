import { ChevronRight } from "lucide-react";
import type { ComponentType } from "react";
import { cn } from "@/lib/utils";

export type FlowStep = {
  label: string;
  icon?: ComponentType<{ className?: string }> | undefined;
};

export function FlowChain({
  steps,
  size = "md",
  className,
}: {
  steps: FlowStep[];
  size?: "sm" | "md" | undefined;
  className?: string | undefined;
}) {
  return (
    <ol className={cn("flex flex-wrap items-center gap-2", className)}>
      {steps.map((step, i) => (
        <li key={step.label} className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full border border-border bg-surface-2 font-mono uppercase tracking-widest text-foreground/90",
              size === "sm" ? "px-2.5 py-1 text-[10px]" : "px-3 py-1.5 text-[11px]",
            )}
          >
            {step.icon && <step.icon className="size-3.5 text-cyan" />}
            {step.label}
          </span>
          {i < steps.length - 1 && <ChevronRight className="size-3.5 text-muted-foreground" />}
        </li>
      ))}
    </ol>
  );
}
