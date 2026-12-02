import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { SparkBars } from "@/components/dashboard/charts";
import { cn } from "@/lib/utils/cn";

export type StatTrend = {
  direction: "up" | "down" | "flat";
  /** Short visible text, e.g. "+12%" or "−1". */
  value: string;
  /** Rest of the sentence, e.g. "vs last month". */
  label: string;
  /** Whether "up" is good (orders) or bad (delivery problems). Default: up is good. */
  upIsGood?: boolean;
};

/**
 * Dashboard KPI card (DESIGN_GUIDELINES §10.16, Shippera reference): header strip with icon + label,
 * big number, a trend line and optional spark bars on the right.
 * Values, trends and series must be computed from real records (src/lib/dashboard/metrics.ts).
 */
export function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  trend,
  series,
}: {
  label: ReactNode;
  value: ReactNode;
  sub?: ReactNode;
  icon: LucideIcon;
  trend?: StatTrend;
  /** Oldest → newest; the newest bar is highlighted. */
  series?: number[];
}) {
  const good = trend
    ? trend.direction === "flat"
      ? null
      : (trend.direction === "up") === (trend.upIsGood ?? true)
    : null;
  const TrendIcon = trend?.direction === "up" ? ArrowUpRight : trend?.direction === "down" ? ArrowDownRight : Minus;
  return (
    <div className="flex h-full flex-col rounded-card border border-border bg-surface">
      <div className="flex items-center gap-2.5 border-b border-border px-4 py-3 sm:px-5">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-card-sm border border-border bg-surface-muted text-ink">
          <Icon aria-hidden="true" className="size-4" />
        </span>
        <p className="min-w-0 truncate text-sm font-semibold text-ink">{label}</p>
      </div>
      <div className="flex flex-1 items-end justify-between gap-4 px-4 pt-4 pb-4 sm:px-5 sm:pb-5">
        <div className="min-w-0">
          <p className="text-metric text-ink tabular-nums">{value}</p>
          {trend ? (
            <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-sm text-muted">
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 font-semibold tabular-nums",
                  good === true && "text-success",
                  good === false && "text-error",
                  good === null && "text-ink",
                )}
              >
                <TrendIcon aria-hidden="true" className="size-4" />
                {trend.value}
              </span>
              {trend.label}
            </p>
          ) : null}
          {sub ? <p className={cn("text-sm text-muted", trend ? "mt-0.5" : "mt-2")}>{sub}</p> : null}
        </div>
        {series?.length ? <SparkBars values={series} /> : null}
      </div>
    </div>
  );
}

/** White card with a title row, used for dashboard panels (Shippera reference). */
export function PanelCard({
  id,
  title,
  meta,
  action,
  icon: Icon,
  children,
  className = "",
  bodyClassName = "",
}: {
  id: string;
  title: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      aria-labelledby={id}
      className={cn("flex min-w-0 flex-col rounded-card border border-border bg-surface", className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-5 pt-5 sm:px-6 sm:pt-6">
        <div className="flex min-w-0 items-start gap-3">
          {Icon ? (
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-card-sm border border-border bg-surface-muted text-ink">
              <Icon aria-hidden="true" className="size-4.5" />
            </span>
          ) : null}
          <div className="min-w-0">
            <h2 id={id} className="text-lg font-semibold tracking-tight">
              {title}
            </h2>
            {meta ? <p className="mt-0.5 text-sm text-muted">{meta}</p> : null}
          </div>
        </div>
        {action}
      </div>
      <div className={cn("flex-1 p-5 pt-4 sm:p-6 sm:pt-5", bodyClassName)}>{children}</div>
    </section>
  );
}
