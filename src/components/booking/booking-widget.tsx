"use client";

import { AlertCircle, ArrowRight, Info, Search } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import Form from "next/form";
import { useEffect, useId, useRef, useState, useTransition, type FormEvent, type KeyboardEvent } from "react";
import { Alert } from "@/components/feedback/alert";
import { Spinner } from "@/components/feedback/spinner";
import { errorTextClass, helpTextClass, inputClass, labelClass, selectClass } from "@/components/forms/styles";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { fetchQuote, type QuoteActionResult } from "@/lib/api/quote-actions";
import type { ServiceLevel, WeightCategory } from "@/lib/api/quote";
import { Flag } from "@/components/ui/flag";
import { cn } from "@/lib/utils/cn";

export type BookingWidgetProps = {
  /** Country options, already localized and sorted on the server. */
  countries: { code: string; name: string }[];
  weightCategories: WeightCategory[];
  serviceLevels: ServiceLevel[];
  isDemo: boolean;
  /** Localized form targets, e.g. "/de/book" and "/de/tracking". */
  bookAction: string;
  trackAction: string;
  /** Country preselected as origin (the business is based in Germany). */
  defaultFromCountry?: string;
  /** Destination preselected on country/route pages. */
  defaultToCountry?: string;
  className?: string;
};

type Tab = "send" | "track";
type Scope = "domestic" | "international";
type SendErrors = Partial<Record<"fromCountry" | "fromPostcode" | "toCountry" | "toPostcode" | "weight", string>>;

/**
 * Homepage quote widget (DESIGN_GUIDELINES §10.6). "Send a parcel" is the default tab.
 * Progressive enhancement: both tabs are plain GET forms that work without JavaScript;
 * JS adds the live price, inline validation and the tab switching.
 */
export function BookingWidget({
  countries,
  weightCategories,
  serviceLevels,
  isDemo,
  bookAction,
  trackAction,
  defaultFromCountry = "DE",
  defaultToCountry = "",
  className,
}: BookingWidgetProps) {
  const t = useTranslations("BookingWidget");
  const tp = useTranslations("Placeholders");
  const format = useFormatter();
  const uid = useId();
  const [tab, setTab] = useState<Tab>("send");
  const sendTabRef = useRef<HTMLButtonElement>(null);
  const trackTabRef = useRef<HTMLButtonElement>(null);

  // Send form state
  const [fromCountry, setFromCountry] = useState(defaultFromCountry);
  const [toCountry, setToCountry] = useState(defaultToCountry);
  // Same-country deliveries are the default; route pages preselect another destination.
  const [scope, setScope] = useState<Scope>(
    defaultToCountry && defaultToCountry !== defaultFromCountry ? "international" : "domestic",
  );
  const destination = scope === "domestic" ? fromCountry : toCountry;
  const [weightId, setWeightId] = useState("");
  const [serviceLevel, setServiceLevel] = useState<ServiceLevel>("standard");
  const [errors, setErrors] = useState<SendErrors>({});
  const [quote, setQuote] = useState<QuoteActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const [retryCount, setRetryCount] = useState(0);
  const requestId = useRef(0);

  // Track form state
  const [trackError, setTrackError] = useState("");

  const ready = Boolean(fromCountry && destination && weightId);

  // Live price: refetch when route, weight or service changes. Stale responses are ignored.
  useEffect(() => {
    if (!ready) return;
    const id = ++requestId.current;
    startTransition(async () => {
      const result = await fetchQuote({
        fromCountry,
        toCountry: destination,
        weightCategoryId: weightId,
        serviceLevel,
      });
      if (id === requestId.current) setQuote(result);
    });
  }, [ready, fromCountry, destination, weightId, serviceLevel, retryCount]);

  const formatPrice = (minor: number) =>
    format.number(minor / 100, { style: "currency", currency: "EUR", minimumFractionDigits: 2 });

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next: Tab = event.key === "Home" ? "send" : event.key === "End" ? "track" : tab === "send" ? "track" : "send";
    setTab(next);
    (next === "send" ? sendTabRef : trackTabRef).current?.focus();
  }

  function validateSend(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget);
    const next: SendErrors = {};
    if (!data.get("from")) next.fromCountry = t("errors.countryRequired");
    if (!String(data.get("fromPostcode") ?? "").trim()) next.fromPostcode = t("errors.postcodeRequired");
    if (data.get("scope") !== "domestic" && !data.get("to")) next.toCountry = t("errors.countryRequired");
    if (!String(data.get("toPostcode") ?? "").trim()) next.toPostcode = t("errors.postcodeRequired");
    if (!data.get("weight")) next.weight = t("errors.weightRequired");
    setErrors(next);
    const firstInvalid = Object.keys(next)[0];
    if (firstInvalid) {
      event.preventDefault();
      document.getElementById(`${uid}-${firstInvalid}`)?.focus();
    }
  }

  function validateTrack(event: FormEvent<HTMLFormElement>) {
    const value = String(new FormData(event.currentTarget).get("numbers") ?? "").trim();
    if (!value) {
      event.preventDefault();
      setTrackError(t("errors.trackRequired"));
      document.getElementById(`${uid}-numbers`)?.focus();
    }
  }

  const fieldError = (key: keyof SendErrors) =>
    errors[key] ? (
      <p id={`${uid}-${key}-error`} className={errorTextClass}>
        <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        {errors[key]}
      </p>
    ) : null;

  const errorProps = (key: keyof SendErrors) => ({
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-error` : undefined,
  });

  const clearError = (key: keyof SendErrors) => errors[key] && setErrors((e) => ({ ...e, [key]: undefined }));

  return (
    <div className={cn("rounded-card border border-border bg-surface p-4 shadow-floating xs:p-5 sm:p-6", className)}>
      {/* Tabs */}
      <div
        role="tablist"
        aria-label={t("label")}
        className="relative grid grid-cols-2 rounded-pill bg-surface-muted p-1"
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-pill bg-surface shadow-card",
            "transition-transform duration-(--motion-base) ease-in-out-soft",
            tab === "track" && "translate-x-full",
          )}
        />
        {(["send", "track"] as const).map((key) => (
          <button
            key={key}
            ref={key === "send" ? sendTabRef : trackTabRef}
            id={`${uid}-tab-${key}`}
            type="button"
            role="tab"
            aria-selected={tab === key}
            aria-controls={`${uid}-panel-${key}`}
            tabIndex={tab === key ? 0 : -1}
            onClick={() => setTab(key)}
            onKeyDown={onTabKeyDown}
            className={cn(
              "relative min-h-11 rounded-pill px-3 text-sm font-semibold transition-colors duration-(--motion-fast) xs:text-body",
              tab === key ? "text-ink" : "text-muted hover:text-ink",
            )}
          >
            {t(`tabs.${key}`)}
          </button>
        ))}
      </div>

      {/* Send a parcel */}
      <div id={`${uid}-panel-send`} role="tabpanel" aria-labelledby={`${uid}-tab-send`} hidden={tab !== "send"}>
        <Form action={bookAction} onSubmit={validateSend} noValidate className="mt-5 space-y-4">
          {/* Delivery scope: same country or cross-border. Native radios, so it also works without JS. */}
          <fieldset className="min-w-0">
            <legend className={labelClass}>{t("scope.legend")}</legend>
            <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-card-sm bg-surface-muted p-1">
              {(["domestic", "international"] as const).map((key) => (
                <label key={key} className="relative">
                  <input
                    type="radio"
                    name="scope"
                    value={key}
                    checked={scope === key}
                    onChange={() => {
                      setScope(key);
                      if (key === "international" && toCountry === fromCountry) setToCountry("");
                      setErrors({});
                    }}
                    className="peer sr-only"
                  />
                  <span className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-2 text-center text-sm font-semibold text-muted transition-colors duration-(--motion-fast) peer-checked:bg-surface peer-checked:text-ink peer-focus-visible:outline-3 peer-focus-visible:outline-focus hover:text-ink">
                    {t(`scope.${key}`)}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {scope === "domestic" ? (
            <>
              <div className="min-w-0">
                <label htmlFor={`${uid}-fromCountry`} className={labelClass}>
                  {t("country")}
                </label>
                <div className="relative mt-1.5">
                  {fromCountry ? (
                    <Flag
                      code={fromCountry}
                      className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-lg"
                    />
                  ) : null}
                  <select
                    id={`${uid}-fromCountry`}
                    name="from"
                    value={fromCountry}
                    onChange={(e) => {
                      setFromCountry(e.target.value);
                      clearError("fromCountry");
                    }}
                    autoComplete="country"
                    className={cn(selectClass, fromCountry && "pl-12")}
                    {...errorProps("fromCountry")}
                  >
                    <option value="">{t("country")}</option>
                    {countries.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                {fieldError("fromCountry")}
              </div>
              <div className="grid grid-cols-1 gap-2 xs:grid-cols-2">
                {(["from", "to"] as const).map((dir) => {
                  const postcodeKey = dir === "from" ? "fromPostcode" : "toPostcode";
                  return (
                    <div key={dir} className="min-w-0">
                      <label htmlFor={`${uid}-${postcodeKey}`} className={labelClass}>
                        {t(dir)}
                        <span className="sr-only">: {t("postcode")}</span>
                      </label>
                      <input
                        id={`${uid}-${postcodeKey}`}
                        name={postcodeKey}
                        type="text"
                        inputMode="text"
                        autoComplete={dir === "from" ? "postal-code" : "off"}
                        placeholder={t("postcode")}
                        onChange={() => clearError(postcodeKey)}
                        className={cn(inputClass, "mt-1.5")}
                        {...errorProps(postcodeKey)}
                      />
                      {fieldError(postcodeKey)}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              {(["from", "to"] as const).map((dir) => {
                const countryKey = dir === "from" ? "fromCountry" : "toCountry";
                const postcodeKey = dir === "from" ? "fromPostcode" : "toPostcode";
                return (
                  <fieldset key={dir} className="min-w-0">
                    <legend className={labelClass}>{t(dir)}</legend>
                    <div className="mt-1.5 grid grid-cols-1 gap-2 xs:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                      <div className="min-w-0">
                        <label htmlFor={`${uid}-${countryKey}`} className="sr-only">
                          {t("country")}
                        </label>
                        <div className="relative">
                          {(dir === "from" ? fromCountry : toCountry) ? (
                            <Flag
                              code={dir === "from" ? fromCountry : toCountry}
                              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-lg"
                            />
                          ) : null}
                          <select
                            id={`${uid}-${countryKey}`}
                            name={dir}
                            value={dir === "from" ? fromCountry : toCountry}
                            onChange={(e) => {
                              (dir === "from" ? setFromCountry : setToCountry)(e.target.value);
                              clearError(countryKey);
                            }}
                            autoComplete={dir === "from" ? "country" : "off"}
                            className={cn(selectClass, (dir === "from" ? fromCountry : toCountry) && "pl-12")}
                            {...errorProps(countryKey)}
                          >
                            <option value="">{t("country")}</option>
                            {countries.map((c) => (
                              <option key={c.code} value={c.code}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="min-w-0">
                        <label htmlFor={`${uid}-${postcodeKey}`} className="sr-only">
                          {t("postcode")}
                        </label>
                        <input
                          id={`${uid}-${postcodeKey}`}
                          name={postcodeKey}
                          type="text"
                          inputMode="text"
                          autoComplete={dir === "from" ? "postal-code" : "off"}
                          placeholder={t("postcode")}
                          onChange={() => clearError(postcodeKey)}
                          className={inputClass}
                          {...errorProps(postcodeKey)}
                        />
                      </div>
                    </div>
                    {fieldError(countryKey)}
                    {fieldError(postcodeKey)}
                  </fieldset>
                );
              })}
            </>
          )}

          {/* Weight */}
          <fieldset className="min-w-0" {...(errors.weight ? { "aria-describedby": `${uid}-weight-error` } : {})}>
            <legend className={labelClass}>{t("weight")}</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {weightCategories.map((w, i) => (
                <label key={w.id} className="relative">
                  <input
                    id={i === 0 ? `${uid}-weight` : undefined}
                    type="radio"
                    name="weight"
                    value={w.id}
                    checked={weightId === w.id}
                    onChange={() => {
                      setWeightId(w.id);
                      clearError("weight");
                    }}
                    className="peer sr-only"
                  />
                  <span
                    className={cn(
                      "inline-flex min-h-11 cursor-pointer items-center rounded-pill border px-3.5 text-sm font-semibold whitespace-nowrap",
                      "transition-colors duration-(--motion-fast)",
                      "border-border-strong text-ink hover:border-ink",
                      "peer-checked:border-ink peer-checked:bg-ink peer-checked:text-surface",
                      "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
                    )}
                  >
                    {t("weightUpTo", { weight: format.number(w.maxKg) })}
                  </span>
                </label>
              ))}
            </div>
            {fieldError("weight")}
            <p className={helpTextClass}>{t("exactWeightNote")}</p>
          </fieldset>

          {/* Service level */}
          {serviceLevels.length > 1 ? (
            <fieldset className="min-w-0">
              <legend className={labelClass}>{t("service")}</legend>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {serviceLevels.map((level) => (
                  <label key={level} className="relative">
                    <input
                      type="radio"
                      name="service"
                      value={level}
                      checked={serviceLevel === level}
                      onChange={() => setServiceLevel(level)}
                      className="peer sr-only"
                    />
                    <span className="flex min-h-11 cursor-pointer items-center justify-center rounded-card-sm border border-border-strong px-3 text-sm font-semibold text-ink transition-colors duration-(--motion-fast) peer-checked:border-brand-strong peer-checked:bg-tint peer-checked:text-ink peer-checked:ring-1 peer-checked:ring-brand-strong peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus hover:border-ink">
                      {t(`services.${level}`)}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <input type="hidden" name="service" value={serviceLevel} />
          )}

          {/* Live price */}
          <PriceDisplay
            ready={ready}
            pending={pending}
            quote={quote}
            isDemo={isDemo}
            formatPrice={formatPrice}
            onRetry={() => setRetryCount((n) => n + 1)}
          />

          <Button type="submit" size="lg" fullWidth>
            {t("continue")}
            <ArrowRight aria-hidden="true" />
          </Button>
        </Form>
      </div>

      {/* Track */}
      <div id={`${uid}-panel-track`} role="tabpanel" aria-labelledby={`${uid}-tab-track`} hidden={tab !== "track"}>
        <Form action={trackAction} onSubmit={validateTrack} noValidate className="mt-5 space-y-4">
          <div>
            <label htmlFor={`${uid}-numbers`} className={labelClass}>
              {t("trackLabel")}
            </label>
            <textarea
              id={`${uid}-numbers`}
              placeholder={tp("trackingNumbers")}
              name="numbers"
              rows={3}
              autoComplete="off"
              spellCheck={false}
              onChange={() => trackError && setTrackError("")}
              aria-invalid={trackError ? true : undefined}
              aria-describedby={`${uid}-numbers-hint${trackError ? ` ${uid}-numbers-error` : ""}`}
              className={cn(inputClass, "mt-1.5 resize-y py-3")}
            />
            <p id={`${uid}-numbers-hint`} className={helpTextClass}>
              {t("trackHint")}
            </p>
            {trackError ? (
              <p id={`${uid}-numbers-error`} className={errorTextClass}>
                <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                {trackError}
              </p>
            ) : null}
          </div>
          <Button type="submit" size="lg" fullWidth>
            <Search aria-hidden="true" />
            {t("trackButton")}
          </Button>
          <p className="text-center text-sm">
            <Link href="/contact" className="font-semibold text-brand-strong underline underline-offset-4">
              {t("needHelp")}
            </Link>
          </p>
        </Form>
      </div>
    </div>
  );
}

function PriceDisplay({
  ready,
  pending,
  quote,
  isDemo,
  formatPrice,
  onRetry,
}: {
  ready: boolean;
  pending: boolean;
  quote: QuoteActionResult | null;
  isDemo: boolean;
  formatPrice: (minor: number) => string;
  onRetry: () => void;
}) {
  const t = useTranslations("BookingWidget");
  const feedback = useTranslations("Feedback");

  if (ready && quote?.status === "error" && !pending) {
    return (
      <Alert
        tone="error"
        title={t("priceError")}
        action={
          <Button size="sm" variant="secondary" onClick={onRetry}>
            {feedback("retry")}
          </Button>
        }
      />
    );
  }
  if (ready && quote?.status === "unavailable" && !pending) {
    return <Alert tone="warning" title={t("routeUnavailable")} />;
  }

  const price = ready && quote?.status === "ok" ? formatPrice(quote.amountMinor) : null;

  return (
    <div className="rounded-card-sm bg-tint p-4">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-muted">{t("price")}</p>
          {/* Announce only the settled price, not every intermediate state. */}
          <p aria-live="polite" aria-atomic="true" className="min-h-9">
            {price ? (
              <span
                className={cn(
                  "text-h3 tabular-nums transition-opacity duration-(--motion-fast)",
                  pending && "opacity-50",
                )}
              >
                <span className="sr-only">{t("price")}: </span>
                {price}
              </span>
            ) : ready && pending ? (
              <span className="inline-flex items-center gap-2 text-body text-muted">
                <Spinner className="size-4" />
                {t("calculating")}
              </span>
            ) : (
              <span className="text-sm text-muted">{t("priceHint")}</span>
            )}
          </p>
        </div>
        {price ? (
          <div className="flex shrink-0 items-center gap-2 pb-1 text-sm text-muted">
            {pending ? <Spinner className="size-4" /> : null}
            {t("vatIncluded")}
          </div>
        ) : null}
      </div>
      {isDemo && price ? (
        <p className="mt-2 flex items-start gap-1.5 text-sm font-semibold text-warning">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {t("demoNotice")}
        </p>
      ) : null}
    </div>
  );
}
