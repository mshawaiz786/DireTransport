import { Info } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { getRoutePrices } from "@/lib/api/quote";
import { Flag } from "@/components/ui/flag";

/** Price table for a route, live from the pricing engine (cached). */
export async function RoutePrices({ from, to, caption }: { from: string; to: string; caption: string }) {
  const [t, format, table] = await Promise.all([
    getTranslations("Destinations"),
    getFormatter(),
    getRoutePrices(from, to),
  ]);
  const money = (minor: number | null) =>
    minor === null ? "–" : format.number(minor / 100, { style: "currency", currency: "EUR" });
  return (
    <div>
      <div
        role="region"
        aria-label={caption}
        tabIndex={0}
        className="relative overflow-x-auto rounded-card border border-border bg-surface"
      >
        <table className="w-full min-w-120 text-left">
          <caption className="p-5 text-left text-h3">
            <span className="mr-2 inline-flex translate-y-[0.1em] items-center gap-1" aria-hidden="true">
              <Flag code={from} />
              <Flag code={to} />
            </span>
            {caption}
          </caption>
          <thead className="bg-surface-muted text-sm text-muted">
            <tr>
              <th scope="col" className="px-5 py-3 font-semibold">
                {t("weight")}
              </th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">
                {t("standard")}
              </th>
              <th scope="col" className="px-5 py-3 text-right font-semibold">
                {t("express")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {table.rows.map((row) => (
              <tr key={row.weight.id}>
                <th scope="row" className="px-5 py-4 font-semibold text-ink">
                  {t("upTo", { weight: format.number(row.weight.maxKg) })}
                </th>
                <td className="px-5 py-4 text-right text-ink tabular-nums">{money(row.standardMinor)}</td>
                <td className="px-5 py-4 text-right text-ink tabular-nums">{money(row.expressMinor)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">{t("vatNote")}</p>
      {table.isDemo ? (
        <p className="mt-2 flex items-start gap-1.5 text-sm font-semibold text-warning">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {t("demoNotice")}
        </p>
      ) : null}
    </div>
  );
}
