"use client";

import { ArrowLeft, ArrowRight, Check, ChevronDown, Info, RotateCcw } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { Alert } from "@/components/feedback/alert";
import { Skeleton, LoadingRegion } from "@/components/feedback/skeleton";
import { Spinner } from "@/components/feedback/spinner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link, usePathname } from "@/i18n/navigation";
import { fetchBreakdown } from "@/lib/api/booking-actions";
import type { PriceBreakdown } from "@/lib/api/booking";
import type { WeightCategory } from "@/lib/api/quote";
import type { DetailsStep, QuoteStep } from "@/lib/booking/schema";
import { cn } from "@/lib/utils/cn";
import { Flag } from "@/components/ui/flag";

export const STEPS = [
  { key: "quote", href: "/book" },
  { key: "details", href: "/book/details" },
  { key: "payment", href: "/book/payment" },
] as const;

/** Progress indicator: "Step 2 of 3" + labelled steps (aria-current="step"). */
export function StepProgress() {
  const t = useTranslations("BookingFlow.progress");
  const pathname = usePathname();
  const current = STEPS.findIndex((step) => step.href === pathname);
  if (current === -1) return null;

  return (
    <nav aria-label={t("label")} className="w-full">
      <p className="text-sm font-semibold text-muted">{t("step", { current: current + 1, total: STEPS.length })}</p>
      <ol className="mt-3 grid grid-cols-3 gap-2">
        {STEPS.map((step, i) => {
          const state = i < current ? "done" : i === current ? "current" : "todo";
          return (
            <li key={step.key} aria-current={state === "current" ? "step" : undefined} className="min-w-0">
              <span
                aria-hidden="true"
                className={cn(
                  "block h-1.5 rounded-pill transition-colors duration-(--motion-base)",
                  state === "todo" ? "bg-border" : "bg-brand-strong",
                )}
              />
              <span
                className={cn(
                  "mt-2 flex items-center gap-1.5 text-sm font-semibold",
                  state === "todo" ? "text-muted" : "text-ink",
                )}
              >
                {state === "done" ? <Check aria-hidden="true" className="size-4 text-success" /> : null}
                <span className="truncate">{t(`steps.${step.key}`)}</span>
                {state === "done" ? <span className="sr-only">({t("completed")})</span> : null}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Live price breakdown for the order summary. Refetches when the inputs change. */
export function usePriceBreakdown(quote?: QuoteStep, details?: DetailsStep) {
  const [breakdown, setBreakdown] = useState<PriceBreakdown | null | undefined>(undefined);
  const [pending, startTransition] = useTransition();
  const key = JSON.stringify([quote, details?.extraInsurance]);

  useEffect(() => {
    if (!quote) return;
    let active = true;
    startTransition(async () => {
      const result = await fetchBreakdown(quote, details);
      if (active) setBreakdown(result);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` captures the relevant inputs
  }, [key]);

  return { breakdown, pending };
}

/** Order summary card: route, parcel, service and the price breakdown (DESIGN_GUIDELINES §10.17 states). */
export function OrderSummary({
  quote,
  details,
  countryName,
  weightCategories,
  className,
}: {
  quote?: QuoteStep;
  details?: DetailsStep;
  countryName: (code: string) => string;
  weightCategories: WeightCategory[];
  className?: string;
}) {
  const t = useTranslations("BookingFlow.summary");
  const tQuote = useTranslations("BookingFlow.quote");
  const format = useFormatter();
  const { breakdown, pending } = usePriceBreakdown(quote, details);
  const money = (minor: number) => format.number(minor / 100, { style: "currency", currency: "EUR" });

  const body = !quote ? null : (
    <>
      <dl className="space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{t("route")}</dt>
          <dd className="min-w-0 text-right font-semibold text-ink">
            <span className="inline-flex flex-wrap items-center justify-end gap-1.5">
              <Flag code={quote.fromCountry} />
              {quote.fromCountry === quote.toCountry ? (
                t("withinCountry", { country: countryName(quote.fromCountry) })
              ) : (
                <>
                  {countryName(quote.fromCountry)} → <Flag code={quote.toCountry} />
                  {countryName(quote.toCountry)}
                </>
              )}
            </span>
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{t("weight")}</dt>
          <dd className="text-right font-semibold text-ink">
            {quote.weightMode === "exact"
              ? `${format.number(quote.exactWeightKg ?? 0)} kg`
              : tQuote("weightUpTo", {
                  weight: format.number(weightCategories.find((w) => w.id === quote.weightCategoryId)?.maxKg ?? 0),
                })}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{t("service")}</dt>
          <dd className="text-right font-semibold text-ink">{tQuote(`services.${quote.serviceLevel}.title`)}</dd>
        </div>
      </dl>

      <div className="mt-5 border-t border-border pt-5" aria-live="polite" aria-busy={pending}>
        {breakdown === undefined ? (
          <LoadingRegion label={t("calculating")} className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="mt-4 h-8 w-1/2" />
          </LoadingRegion>
        ) : breakdown === null ? (
          <Alert tone="warning" title={t("unavailable")} />
        ) : (
          <div className={cn("transition-opacity duration-(--motion-fast)", pending && "opacity-60")}>
            <ul className="space-y-2 text-sm">
              {breakdown.lines.map((line) => (
                <li key={line.key} className="flex justify-between gap-4">
                  <span className="text-text">{t(`lines.${line.key}`)}</span>
                  <span className="text-ink tabular-nums">{money(line.amountMinor)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex items-end justify-between gap-4">
              <span className="font-semibold text-ink">{t("total")}</span>
              <span className="flex items-center gap-2 text-h3 tabular-nums">
                {pending ? <Spinner className="size-4" /> : null}
                {money(breakdown.totalMinor)}
              </span>
            </div>
            <p className="mt-1 text-right text-sm text-muted">
              {t("vatIncluded", { rate: breakdown.vatRatePercent, amount: money(breakdown.vatIncludedMinor) })}
            </p>
            {breakdown.isDemo ? (
              <p className="mt-3 flex items-start gap-1.5 text-sm font-semibold text-warning">
                <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                {t("demoNotice")}
              </p>
            ) : null}
          </div>
        )}
      </div>
    </>
  );

  return (
    <aside
      aria-labelledby="order-summary-title"
      className={cn("lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]", className)}
    >
      {/* Mobile: collapsible. Desktop: always open. */}
      <details className="group rounded-card border border-border bg-surface shadow-card lg:hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 [&::-webkit-details-marker]:hidden">
          <span id="order-summary-title" className="font-semibold text-ink">
            {t("title")}
          </span>
          <span className="flex items-center gap-2 font-semibold text-ink tabular-nums">
            {breakdown ? money(breakdown.totalMinor) : null}
            <ChevronDown aria-hidden="true" className="size-5 transition-transform group-open:rotate-180" />
          </span>
        </summary>
        <div className="px-5 pb-5">{body}</div>
      </details>
      <div className="hidden rounded-card border border-border bg-surface p-6 shadow-card lg:block">
        <h2 className="text-h3">{t("title")}</h2>
        <div className="mt-5">{body}</div>
      </div>
    </aside>
  );
}

/**
 * Back + Continue. On phones it's a fixed bottom bar (thumb reach); the page
 * reserves space below so the bar never covers a focused field (WCAG 2.4.11).
 */
export function StepActions({
  formId,
  backHref,
  submitLabel,
  submitting = false,
  icon = "arrow",
}: {
  formId: string;
  backHref?: "/book" | "/book/details";
  submitLabel: string;
  submitting?: boolean;
  icon?: "arrow" | "none";
}) {
  const t = useTranslations("BookingFlow.common");
  return (
    <div className="step-actions-bar fixed inset-x-0 bottom-0 z-(--z-sticky) border-t border-border bg-surface/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:px-6 lg:static lg:z-auto lg:mt-10 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
      <div className="mx-auto flex max-w-content items-center justify-between gap-3">
        {backHref ? (
          <Link
            href={backHref}
            transitionTypes={["step-back"]}
            className={buttonVariants({ variant: "ghost", className: "shrink-0 px-3 sm:px-5" })}
          >
            <ArrowLeft aria-hidden="true" />
            {t("back")}
          </Link>
        ) : (
          <span />
        )}
        <Button type="submit" form={formId} size="lg" loading={submitting} className="min-w-0 flex-1 sm:flex-none">
          <span className="truncate">{submitLabel}</span>
          {icon === "arrow" && !submitting ? <ArrowRight aria-hidden="true" /> : null}
        </Button>
      </div>
    </div>
  );
}

/** Shown when a step is opened without the data from the previous steps. */
export function SessionExpired() {
  const t = useTranslations("BookingFlow.common");
  return (
    <Alert
      tone="warning"
      title={t("sessionExpiredTitle")}
      action={
        <Link href="/book" className={buttonVariants({ size: "sm" })}>
          <RotateCcw aria-hidden="true" />
          {t("startAgain")}
        </Link>
      }
    >
      {t("sessionExpiredText")}
    </Alert>
  );
}

/** Skeleton for a step while the draft is read from storage. */
export function StepSkeleton({ label }: { label: string }) {
  return (
    <LoadingRegion label={label} className="space-y-6">
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-5 w-full max-w-md" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
      <Skeleton className="h-32" />
    </LoadingRegion>
  );
}

/** Two-column step layout: form + summary. */
export function StepLayout({ children, summary }: { children: ReactNode; summary: ReactNode }) {
  return (
    <div className="grid gap-8 pb-28 lg:grid-cols-12 lg:gap-12 lg:pb-0">
      <div className="order-2 min-w-0 lg:order-1 lg:col-span-7 xl:col-span-8">{children}</div>
      <div className="order-1 min-w-0 lg:order-2 lg:col-span-5 xl:col-span-4">{summary}</div>
    </div>
  );
}
