import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Placeholder block shown while content loads (DESIGN_GUIDELINES §10.17).
 * Hidden from screen readers: the surrounding region announces loading
 * via <LoadingRegion> instead. The pulse stops under reduced motion.
 */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "rounded-card-sm bg-surface-muted motion-safe:animate-[skeleton-pulse_1.6s_ease-in-out_infinite]",
        className,
      )}
      {...props}
    />
  );
}

/** Lines of text. The last line is shorter so it reads as a paragraph. */
export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("space-y-2.5", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn("h-4 rounded-md", i === lines - 1 && lines > 1 ? "w-2/3" : "w-full")} />
      ))}
    </div>
  );
}

/**
 * Wraps skeletons so assistive tech hears "Loading …" once, instead of nothing.
 * Use as the Suspense fallback root.
 */
export function LoadingRegion({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
