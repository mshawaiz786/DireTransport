import type { ComponentProps } from "react";
import { Skeleton } from "@/components/feedback/skeleton";
import { cn } from "@/lib/utils/cn";
import { StatCard } from "./stat-card";

export type StatItem = ComponentProps<typeof StatCard> & { key: string };

/**
 * KPI row for every portal/admin tab (DESIGN_GUIDELINES §10.16): the dashboard's StatCard in the
 * dashboard's 1 → 2 → 4 column grid, so each tab opens the same way. Every value must be computed
 * from API records (src/lib/dashboard), never typed in.
 */
export function StatGrid({ items, className }: { items: StatItem[]; className?: string }) {
  return (
    <ul className={cn("mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>
      {items.map(({ key, ...item }) => (
        <li key={key}>
          <StatCard {...item} />
        </li>
      ))}
    </ul>
  );
}

/** Placeholder for a StatGrid while its records load (same grid, same card height). */
export function StatGridSkeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4", className)}>
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-36 rounded-card" />
      ))}
    </div>
  );
}
