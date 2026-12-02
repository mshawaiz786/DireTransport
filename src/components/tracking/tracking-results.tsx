import { ArrowRight, Info, PackageSearch, SearchX } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Alert } from "@/components/feedback/alert";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingRegion, Skeleton } from "@/components/feedback/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { stateIcon, stateTone } from "@/components/shipments/shipment-status";
import { StatusBadge } from "@/components/ui/status-badge";
import { getPathname, Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getTrackingResults, parseTrackingNumbers, TRACKING_STATES, type TrackingResult } from "@/lib/api/tracking";
import { cn } from "@/lib/utils/cn";
import { TrackingForm } from "./tracking-form";
import { Flag } from "@/components/ui/flag";

/** Reads the query string, renders the prefilled form and the results (streamed under Suspense). */
export async function TrackingSearch({ searchParams }: { searchParams: Promise<{ numbers?: string | string[] }> }) {
  const [{ numbers: query }, locale, t] = await Promise.all([searchParams, getLocale(), getTranslations("Tracking")]);
  const { numbers, truncated } = parseTrackingNumbers(query);
  const action = getPathname({ href: "/tracking", locale: locale as AppLocale });

  let results: TrackingResult[] | null = null;
  let failed = false;
  if (numbers.length) {
    try {
      results = await getTrackingResults(numbers);
    } catch {
      failed = true;
    }
  }

  return (
    <>
      <TrackingForm action={action} defaultValue={numbers.join(", ")} />
      <div className="mt-10 space-y-6" aria-live="polite">
        {truncated ? <Alert tone="warning" title={t("tooMany")} /> : null}
        {failed ? (
          <Alert tone="error" title={t("error.title")}>
            {t("error.text")}
          </Alert>
        ) : null}
        {!numbers.length ? (
          <EmptyState icon={PackageSearch} title={t("empty.title")} description={t("empty.text")} />
        ) : null}
        {results ? (
          <>
            <h2 className="text-h3">{t("resultsTitle", { count: results.length })}</h2>
            <ul className="space-y-6">
              {results.map((result) => (
                <li key={result.number}>
                  <ResultCard result={result} />
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </>
  );
}

async function ResultCard({ result }: { result: TrackingResult }) {
  const [t, format, locale] = await Promise.all([getTranslations("Tracking"), getFormatter(), getLocale()]);
  const country = new Intl.DisplayNames([locale], { type: "region" });

  if (result.status !== "found") {
    const key = result.status === "invalid" ? "invalid" : "notFound";
    return (
      <article className="rounded-card border border-border p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <SearchX aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-muted" />
          <div className="min-w-0">
            <h3 className="font-semibold break-all text-ink">{t(`${key}.title`, { number: result.number })}</h3>
            <p className="mt-1 text-muted">{t(`${key}.text`)}</p>
          </div>
        </div>
      </article>
    );
  }

  const StateIcon = stateIcon[result.state];
  const reachedIndex =
    result.state === "exception" ? -1 : TRACKING_STATES.indexOf(result.state as (typeof TRACKING_STATES)[number]);
  const date = (iso: string) => format.dateTime(new Date(iso), { dateStyle: "medium", timeStyle: "short" });

  return (
    <article
      aria-labelledby={`track-${result.number}`}
      className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-muted">{t("number")}</p>
          <h3 id={`track-${result.number}`} className="text-h3 break-all tabular-nums">
            {result.number}
          </h3>
        </div>
        <StatusBadge tone={stateTone[result.state]} icon={StateIcon}>
          {t(`states.${result.state}`)}
        </StatusBadge>
      </div>

      <dl className="mt-5 grid gap-4 border-y border-border py-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted">{t("from")}</dt>
          <dd className="flex items-center gap-1.5 font-semibold text-ink">
            <Flag code={result.fromCountry} />
            {country.of(result.fromCountry)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">{t("to")}</dt>
          <dd className="flex items-center gap-1.5 font-semibold text-ink">
            <Flag code={result.toCountry} />
            {country.of(result.toCountry)}
          </dd>
        </div>
        <div>
          <dt className="text-muted">{result.state === "delivered" ? t("deliveredOn") : t("estimated")}</dt>
          <dd className="font-semibold text-ink">
            {result.state === "delivered"
              ? date(result.events[0].at)
              : result.estimatedDelivery
                ? format.dateTime(new Date(result.estimatedDelivery), { dateStyle: "full" })
                : "–"}
          </dd>
        </div>
      </dl>

      {/* Progress: 5 milestones, completed in brand color; works without color via text labels. */}
      <ol className="mt-5 grid grid-cols-5 gap-1.5" aria-label={t("progress")}>
        {TRACKING_STATES.map((state, i) => {
          const done = reachedIndex >= i || (result.state === "exception" && i <= 2);
          return (
            <li key={state} className="min-w-0">
              <span
                aria-hidden="true"
                className={cn(
                  "block h-1.5 rounded-pill",
                  done ? (result.state === "exception" && i === 2 ? "bg-error" : "bg-brand-strong") : "bg-border",
                )}
              />
              <span className="sr-only">
                {t(`states.${state}`)}: {done ? t("done") : t("pending")}
              </span>
            </li>
          );
        })}
      </ol>

      {result.state === "exception" ? (
        <Alert
          tone="error"
          className="mt-5"
          title={t("exceptionTitle")}
          live={false}
          action={
            <Link href="/contact" className={buttonVariants({ size: "sm", variant: "secondary" })}>
              {t("contactSupport")}
              <ArrowRight aria-hidden="true" />
            </Link>
          }
        >
          {t("exceptionText")}
        </Alert>
      ) : null}

      <details className="group mt-5" open={result.events.length <= 3}>
        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-semibold text-brand-strong [&::-webkit-details-marker]:hidden">
          {t("history")}
          <ArrowRight aria-hidden="true" className="size-4 transition-transform group-open:rotate-90" />
        </summary>
        <ol className="mt-3 space-y-0">
          {result.events.map((event, i) => {
            const Icon = stateIcon[event.state];
            const latest = i === 0;
            return (
              <li key={`${event.state}-${event.at}`} className="relative flex gap-4 pb-5 last:pb-0">
                {i < result.events.length - 1 ? (
                  <span aria-hidden="true" className="absolute top-9 bottom-0 left-4 w-px bg-border" />
                ) : null}
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative inline-flex size-8 shrink-0 items-center justify-center rounded-pill",
                    event.state === "exception"
                      ? "bg-error-soft text-error"
                      : latest
                        ? "bg-brand-strong text-on-brand ring-4 ring-tint"
                        : "bg-surface-muted text-ink",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0 pt-1">
                  <p className="font-semibold text-ink">{t(`states.${event.state}`)}</p>
                  <p className="text-sm text-muted">
                    <time dateTime={event.at}>{date(event.at)}</time> · {event.location}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </details>

      {result.isDemo ? (
        <p className="mt-4 flex items-start gap-1.5 text-sm font-semibold text-warning">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {t("demoNotice")}
        </p>
      ) : null}
    </article>
  );
}

/** Skeleton mirroring the form + one result card (no layout shift when results arrive). */
export async function TrackingSkeleton() {
  const t = await getTranslations("Tracking");
  return (
    <LoadingRegion label={t("loading")}>
      <Skeleton className="h-40 rounded-card sm:h-36" />
      <div className="mt-10 space-y-4">
        <Skeleton className="h-7 w-48" />
        <div className="space-y-4 rounded-card border border-border p-6">
          <div className="flex justify-between gap-4">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-8 w-28 rounded-pill" />
          </div>
          <Skeleton className="h-16" />
          <Skeleton className="h-2" />
          <Skeleton className="h-24" />
        </div>
      </div>
    </LoadingRegion>
  );
}
