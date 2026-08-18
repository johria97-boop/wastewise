import { AlertTriangle, Inbox, Loader2 } from "lucide-react";
import type { ReactNode } from "react";

export function LoadingState({ label = "Syncing with MQTT stream…" }: { label?: string }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border p-8 text-center">
      <Loader2 className="size-5 animate-spin text-cyan" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export function EmptyState({
  title = "Nothing here yet",
  description = "Data will appear as soon as the ecosystem reports it.",
  action,
}: {
  title?: string | undefined;
  description?: string | undefined;
  action?: ReactNode | undefined;
}) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border p-8 text-center">
      <Inbox className="size-5 text-muted-foreground" />
      <p className="font-display text-sm font-semibold">{title}</p>
      <p className="max-w-sm text-xs text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

export function ErrorState({
  message = "We couldn't reach the WasteWise API.",
  onRetry,
}: {
  message?: string | undefined;
  onRetry?: (() => void) | undefined;
}) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-critical/40 bg-critical/5 p-8 text-center">
      <AlertTriangle className="size-5 text-critical" />
      <p className="text-sm text-foreground">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-lg border border-border bg-surface-2 px-3 py-1.5 text-xs font-medium hover:border-cyan/50"
        >
          Retry
        </button>
      )}
    </div>
  );
}
