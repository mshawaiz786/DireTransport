import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Dashboard charts (DESIGN_GUIDELINES §10.16 "Charts"). Server-rendered SVG + HTML, no chart library,
 * no requests. Rules: one hue per series (brand = the current period, neutral dashed = comparison),
 * thin marks, recessive grid, hover tooltips, and every chart has a text alternative (sr-only table
 * or a visible legend with values). Values always come from src/lib/dashboard/metrics.ts.
 */

/* -------------------------------------------------------------------------------------------- */
/* Spark bars: tiny trend inside a KPI card. Decorative: the card's number and trend line carry */
/* the meaning, so it is aria-hidden.                                                            */
/* -------------------------------------------------------------------------------------------- */

export function SparkBars({ values, className }: { values: number[]; className?: string }) {
  const max = Math.max(...values, 1);
  const gap = 3;
  const barW = 8;
  const h = 44;
  const w = values.length * barW + (values.length - 1) * gap;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${w} ${h}`}
      className={cn("h-11 w-auto shrink-0 overflow-visible", className)}
    >
      <defs>
        <linearGradient id="spark-fade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--color-brand)" stopOpacity="0.32" />
          <stop offset="1" stopColor="var(--color-brand)" stopOpacity="0.06" />
        </linearGradient>
      </defs>
      {values.map((v, i) => {
        const bh = Math.max(4, (v / max) * h);
        const last = i === values.length - 1;
        return (
          <rect
            key={i}
            x={i * (barW + gap)}
            y={h - bh}
            width={barW}
            height={bh}
            rx={2.5}
            fill={last ? "var(--color-brand)" : "url(#spark-fade)"}
          />
        );
      })}
    </svg>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Area chart: one series (+ optional dashed comparison). HTML axes so text never stretches.     */
/* -------------------------------------------------------------------------------------------- */

export type ChartPoint = {
  label: string;
  value: number;
  valueLabel: string;
  previous?: number;
  previousLabel?: string;
};

function niceMax(v: number) {
  if (v <= 0) return 1;
  const pow = 10 ** Math.floor(Math.log10(v));
  const n = v / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * pow;
}

export function AreaChart({
  id,
  points,
  caption,
  seriesLabel,
  previousLabel,
  formatTick,
  className,
}: {
  /** Unique per page (gradient id). */
  id: string;
  points: ChartPoint[];
  /** Caption of the screen-reader table. */
  caption: string;
  seriesLabel: string;
  previousLabel?: string;
  formatTick: (value: number) => string;
  className?: string;
}) {
  const hasPrev = points.some((p) => p.previous !== undefined);
  const max = niceMax(Math.max(...points.map((p) => Math.max(p.value, p.previous ?? 0))) * 1.1);
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((f) => max * f);
  const n = points.length;
  const x = (i: number) => (n === 1 ? 50 : (i / (n - 1)) * 100);
  const y = (v: number) => 100 - (v / max) * 100;

  // Smooth curve through the points (monotone-ish cubic, keeps the line calm).
  const path = (vals: number[]) =>
    vals
      .map((v, i) => {
        if (i === 0) return `M${x(0)} ${y(v)}`;
        const cx = (x(i - 1) + x(i)) / 2;
        return `C${cx} ${y(vals[i - 1])} ${cx} ${y(v)} ${x(i)} ${y(v)}`;
      })
      .join(" ");
  const line = path(points.map((p) => p.value));
  const area = `${line} L100 100 L0 100 Z`;

  return (
    <div className={cn("min-w-0 overflow-x-clip", className)}>
      <div aria-hidden="true" className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
        {/* Y axis */}
        <ul className="flex h-56 flex-col justify-between text-right text-sm text-muted tabular-nums sm:h-64">
          {ticks.map((tick) => (
            <li key={tick} className="-my-2.5 leading-5">
              {formatTick(tick)}
            </li>
          ))}
        </ul>

        {/* Plot */}
        <div className="relative h-56 sm:h-64">
          {ticks.map((tick, i) => (
            <span
              key={tick}
              className={cn(
                "absolute inset-x-0 border-t",
                i === ticks.length - 1 ? "border-border" : "border-dashed border-border/80",
              )}
              style={{ top: `${(i / (ticks.length - 1)) * 100}%` }}
            />
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            <defs>
              <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="var(--color-brand)" stopOpacity="0.22" />
                <stop offset="1" stopColor="var(--color-brand)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill={`url(#${id}-fill)`} />
            {hasPrev ? (
              <path
                d={path(points.map((p) => p.previous ?? 0))}
                fill="none"
                stroke="var(--color-border-strong)"
                strokeWidth={2}
                strokeDasharray="5 5"
                vectorEffect="non-scaling-stroke"
              />
            ) : null}
            <path
              d={line}
              fill="none"
              stroke="var(--color-brand)"
              strokeWidth={2.25}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* Hover columns: crosshair + marker + tooltip per point. */}
          {points.map((p, i) => (
            <div
              key={p.label}
              className="group absolute inset-y-0 -translate-x-1/2"
              style={{ left: `${x(i)}%`, width: `${100 / n}%` }}
            >
              <span className="absolute inset-y-0 left-1/2 border-l border-dashed border-brand/50 opacity-0 transition-opacity duration-(--motion-fast) group-hover:opacity-100" />
              <span
                className={cn(
                  "absolute left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-pill border-2 border-surface bg-brand shadow-soft transition-opacity duration-(--motion-fast)",
                  i === n - 1 ? "opacity-100" : "opacity-0 group-hover:opacity-100",
                )}
                style={{ top: `${y(p.value)}%` }}
              />
              <span
                className={cn(
                  "pointer-events-none absolute z-(--z-raised) hidden w-max -translate-y-full rounded-card-sm border border-border bg-surface px-3 py-2 text-sm whitespace-nowrap text-ink shadow-card group-hover:block",
                  i > n / 2 ? "right-1/2" : "left-1/2",
                )}
                style={{ top: `calc(${y(p.value)}% - 0.75rem)` }}
              >
                <span className="block text-muted">{p.label}</span>
                <span className="flex items-center gap-2 font-semibold">
                  <span className="size-2 rounded-pill bg-brand" />
                  {p.valueLabel}
                </span>
                {p.previousLabel ? (
                  <span className="flex items-center gap-2 text-muted">
                    <span className="size-2 rounded-pill bg-border-strong" />
                    {p.previousLabel}
                  </span>
                ) : null}
              </span>
            </div>
          ))}
        </div>

        {/* X axis */}
        <span />
        <ul className="relative mt-3 h-5 text-sm text-muted">
          {points.map((p, i) => (
            <li
              key={p.label}
              className={cn(
                "absolute -translate-x-1/2 whitespace-nowrap",
                // Keep every other label on small plots so they never collide.
                (n - 1 - i) % 2 === 1 && "hidden sm:block",
              )}
              style={{ left: `${x(i)}%` }}
            >
              {p.label}
            </li>
          ))}
        </ul>
      </div>

      {/* Legend */}
      <ul aria-hidden="true" className="mt-5 flex flex-wrap justify-end gap-x-5 gap-y-1 text-sm text-muted">
        <li className="inline-flex items-center gap-2">
          <span className="h-0.5 w-4 rounded-pill bg-brand" />
          {seriesLabel}
        </li>
        {hasPrev && previousLabel ? (
          <li className="inline-flex items-center gap-2">
            <span className="w-4 border-t-2 border-dashed border-border-strong" />
            {previousLabel}
          </li>
        ) : null}
      </ul>

      {/* Text alternative */}
      <div className="sr-only">
        <table>
          <caption>{caption}</caption>
          <thead>
            <tr>
              <th scope="col">{caption}</th>
              <th scope="col">{seriesLabel}</th>
              {hasPrev && previousLabel ? <th scope="col">{previousLabel}</th> : null}
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.label}>
                <th scope="row">{p.label}</th>
                <td>{p.valueLabel}</td>
                {hasPrev && previousLabel ? <td>{p.previousLabel}</td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------------------------- */
/* Segmented gauge (Shippera "Revenue overview"): share of a total split into ≤ 3 parts.         */
/* The legend next to it lists every value as text, so the arc itself is aria-hidden.           */
/* -------------------------------------------------------------------------------------------- */

export type GaugeSegment = { key: string; value: number; tone: "brand" | "ink" | "muted" };

const gaugeTone = {
  brand: "var(--color-brand)",
  ink: "var(--color-ink)",
  muted: "var(--color-border)",
};

export function Gauge({
  segments,
  center,
  className,
}: {
  segments: GaugeSegment[];
  center: ReactNode;
  className?: string;
}) {
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  const ticks = 24;
  const cx = 120;
  const cy = 120;
  const r1 = 78;
  const r2 = 108;
  // Cumulative share boundaries → which segment each tick belongs to.
  const bounds = segments.reduce<number[]>((acc, seg) => [...acc, (acc.at(-1) ?? 0) + seg.value / total], []);

  return (
    <div className={cn("relative mx-auto w-full max-w-72", className)}>
      <svg aria-hidden="true" focusable="false" viewBox="0 0 240 128" className="w-full">
        {Array.from({ length: ticks }, (_, k) => {
          const share = (k + 0.5) / ticks;
          const segIndex = bounds.findIndex((b) => share <= b + 1e-9);
          const seg = segments[segIndex === -1 ? segments.length - 1 : segIndex];
          // 180° → 0°, small gap between ticks.
          const angle = Math.PI - (k + 0.5) * (Math.PI / ticks);
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          return (
            <line
              key={k}
              x1={cx + r1 * cos}
              y1={cy - r1 * sin}
              x2={cx + r2 * cos}
              y2={cy - r2 * sin}
              stroke={gaugeTone[seg.tone]}
              strokeOpacity={seg.tone === "brand" ? 0.55 + 0.45 * (k / ticks) : 1}
              strokeWidth={9}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">{center}</div>
    </div>
  );
}
