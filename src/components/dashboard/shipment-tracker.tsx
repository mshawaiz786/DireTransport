import { ArrowUpRight, Check, Radar } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { EuropeMap } from "@/components/map/europe-map";
import { PanelCard } from "@/components/portal/stat-card";
import { ShipmentStatus } from "@/components/shipments/shipment-status";
import { Link } from "@/i18n/navigation";
import type { ShipmentSummary } from "@/lib/api/account";
import { TRACKING_STATES } from "@/lib/api/tracking";
import { cn } from "@/lib/utils/cn";
import { Flag } from "@/components/ui/flag";

/**
 * "Shipment tracking" panel (Shippera reference): route map, tracking number, status and a
 * vertical step timeline. Only the booking date is shown; per-step times come with the
 * tracking API (no invented times).
 */
export async function ShipmentTracker({
  id,
  shipment,
  detailPath,
  className,
}: {
  id: string;
  shipment: ShipmentSummary;
  detailPath: "/account/shipments/[id]" | "/admin/orders/[id]";
  className?: string;
}) {
  const [t, tStates, format, locale] = await Promise.all([
    getTranslations("Dashboard.tracker"),
    getTranslations("Tracking.states"),
    getFormatter(),
    getLocale(),
  ]);
  const country = new Intl.DisplayNames([locale], { type: "region" });
  const problem = shipment.state === "exception";
  // A delivery problem is shown on the transit step.
  const reached = problem ? 2 : TRACKING_STATES.indexOf(shipment.state as (typeof TRACKING_STATES)[number]);

  return (
    <PanelCard id={id} icon={Radar} title={t("title")} meta={t("meta")} className={className}>
      <div className="relative overflow-hidden rounded-card-sm border border-border bg-canvas">
        <EuropeMap
          highlighted={[shipment.fromCountry, shipment.toCountry]}
          routes={[shipment.toCountry]}
          origin={shipment.fromCountry}
          className="-my-[8%] [mask-image:radial-gradient(ellipse_80%_75%_at_50%_50%,black_55%,transparent_100%)]"
        />
      </div>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-muted">{t("number")}</p>
          <Link
            href={{ pathname: detailPath, params: { id: shipment.id } }}
            className="group inline-flex items-center gap-1 font-semibold break-all text-ink hover:text-brand-strong"
          >
            {shipment.trackingNumber}
            <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted group-hover:text-brand-strong" />
            <span className="sr-only">{t("details")}</span>
          </Link>
        </div>
        <ShipmentStatus state={shipment.state} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 rounded-card-sm bg-surface-muted p-3 text-sm">
        <div className="min-w-0">
          <dt className="text-muted">{t("from")}</dt>
          <dd className="flex items-center gap-1.5 truncate font-semibold text-ink">
            <Flag code={shipment.fromCountry} />
            {shipment.fromCity}, {country.of(shipment.fromCountry)}
          </dd>
        </div>
        <div className="min-w-0">
          <dt className="text-muted">{t("to")}</dt>
          <dd className="flex items-center gap-1.5 truncate font-semibold text-ink">
            <Flag code={shipment.toCountry} />
            {shipment.toCity}, {country.of(shipment.toCountry)}
          </dd>
        </div>
      </dl>

      <ol className="mt-5" aria-label={t("steps")}>
        {TRACKING_STATES.map((state, i) => {
          const done = i < reached || (i === reached && state === "delivered");
          const current = i === reached && !done;
          return (
            <li key={state} aria-current={current ? "step" : undefined} className="relative flex gap-3 pb-4 last:pb-0">
              {i < TRACKING_STATES.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-6 bottom-0 left-2.75 w-0.5 rounded-pill",
                    done ? "bg-brand" : "bg-border",
                  )}
                />
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  "relative mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-pill",
                  done && "bg-brand text-white",
                  current && (problem ? "bg-error" : "bg-brand"),
                  !done && !current && "border-2 border-border bg-surface",
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} /> : null}
                {current ? (
                  <>
                    <span className={cn("absolute inset-0 ping rounded-pill", problem ? "bg-error" : "bg-brand")} />
                    <span className="relative size-2 rounded-pill bg-white" />
                  </>
                ) : null}
              </span>
              <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3">
                <p className={cn("text-sm font-semibold", done || current ? "text-ink" : "text-muted")}>
                  {current && problem ? tStates("exception") : tStates(state)}
                  <span className="sr-only">
                    {" "}
                    ({done ? t("stepDone") : current ? t("stepCurrent") : t("stepUpcoming")})
                  </span>
                </p>
                {i === 0 ? (
                  <p className="text-sm text-muted tabular-nums">
                    {format.dateTime(new Date(shipment.createdAt), { dateStyle: "medium" })}
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </PanelCard>
  );
}
