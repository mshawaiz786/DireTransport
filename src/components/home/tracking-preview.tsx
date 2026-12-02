import { Check, Truck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { cn } from "@/lib/utils/cn";

/** Steps of the illustrative shipment; the 3rd is the current one. Cities only, no invented times. */
const STEPS = [
  { state: "booked", place: "Berlin" },
  { state: "picked_up", place: "Berlin" },
  { state: "in_transit", place: "Hub" },
  { state: "out_for_delivery", place: "Paris" },
] as const;
const CURRENT = 2;

/**
 * Small "what tracking looks like" card for the hero banner (Tracklane / Shippera reference).
 * Clearly labelled as an EXAMPLE: sample tracking number, no dates, no claims.
 */
export async function TrackingPreview({ className }: { className?: string }) {
  const [t, tStates] = await Promise.all([getTranslations("Home.hero.preview"), getTranslations("Tracking.states")]);
  return (
    <figure
      aria-label={t("label")}
      className={cn("rounded-card border border-border bg-surface/95 p-4 shadow-floating backdrop-blur-md", className)}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">{t("title")}</p>
        <span className="rounded-pill bg-surface-muted px-2.5 py-0.5 text-sm font-medium text-muted">
          {t("example")}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 rounded-card-sm bg-surface-muted px-3 py-2.5">
        <div className="min-w-0">
          <p className="text-sm text-muted">{t("idLabel")}</p>
          <p className="font-semibold text-ink tabular-nums">DT00001HDX</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-pill bg-tint px-2.5 py-1 text-sm font-semibold text-ink">
          <Truck aria-hidden="true" className="size-4 text-brand" />
          {tStates("in_transit")}
        </span>
      </div>
      <ol className="mt-4 space-y-0">
        {STEPS.map((step, i) => {
          const done = i < CURRENT;
          const current = i === CURRENT;
          return (
            <li key={step.state} className="relative flex gap-3 pb-3 last:pb-0">
              {i < STEPS.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-5 bottom-0 left-2.25 w-0.5 rounded-pill",
                    done ? "bg-brand" : "bg-border",
                  )}
                />
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  "relative mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-pill",
                  done && "bg-brand text-white",
                  current && "bg-brand ring-4 ring-brand/20",
                  !done && !current && "border-2 border-border bg-surface",
                )}
              >
                {done ? <Check className="size-3" strokeWidth={3} /> : null}
                {current ? <span className="size-2 rounded-pill bg-white" /> : null}
              </span>
              <p className="flex min-w-0 flex-1 items-baseline justify-between gap-3 text-sm">
                <span className={cn("font-medium", done || current ? "text-ink" : "text-muted")}>
                  {tStates(step.state)}
                </span>
                <span className="text-muted">{step.place}</span>
              </p>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
