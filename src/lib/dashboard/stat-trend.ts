import type { getFormatter } from "next-intl/server";
import type { StatTrend } from "@/components/portal/stat-card";
import type { Trend } from "./metrics";

type Formatter = Awaited<ReturnType<typeof getFormatter>>;

/** Turns a computed Trend into the StatCard trend line ("+3" for counts, "+12%" for amounts). */
export function toStatTrend(
  format: Formatter,
  tr: Trend,
  kind: "count" | "percent",
  label: string,
  upIsGood = true,
): StatTrend {
  const signed = (n: number) => (tr.direction === "down" ? -n : n);
  return {
    direction: tr.direction,
    upIsGood,
    label,
    value:
      kind === "count" || tr.percent === null
        ? format.number(signed(tr.diff), { signDisplay: "exceptZero" })
        : format.number(signed(tr.percent) / 100, { style: "percent", signDisplay: "exceptZero" }),
  };
}
