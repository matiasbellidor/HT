import { cn } from "../../lib/cn";

/** Placeholder block shown while a lazy screen loads. */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-shimmer rounded-ctl bg-raised", className)} aria-hidden="true" />;
}

export function ScreenSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-label="Cargando la pantalla" className="space-y-6">
      <Skeleton className="h-9 w-48" />
      <Skeleton className="h-5 w-72 max-w-full" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-56 rounded-panel" />
        <Skeleton className="h-56 rounded-panel" />
      </div>
      <Skeleton className="h-64 rounded-panel" />
    </div>
  );
}
