"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ChoiceCards, ErrorSummary, SelectField, TextField } from "@/components/forms/fields";
import { labelClass } from "@/components/forms/styles";
import { useRouter } from "@/i18n/navigation";
import type { ServiceLevel, WeightCategory } from "@/lib/api/quote";
import { postcodeExample } from "@/lib/booking/postcodes";
import { fieldErrors, quoteStepSchema, type QuoteStep as QuoteData } from "@/lib/booking/schema";
import { useBooking } from "./booking-context";
import { OrderSummary, StepActions, StepLayout, StepSkeleton } from "./shared";

export type QuoteStepProps = {
  countries: { code: string; name: string }[];
  weightCategories: WeightCategory[];
  serviceLevels: ServiceLevel[];
};

const FORM_ID = "booking-quote";

/** Step 1 — route, weight, service (PAGES.md §2.1). Prefilled from the home widget's query string or the draft. */
export function QuoteStep({ countries, weightCategories, serviceLevels }: QuoteStepProps) {
  const { draft, hydrated, setQuote } = useBooking();
  const t = useTranslations("BookingFlow");
  if (!hydrated) return <StepSkeleton label={t("common.loading")} />;
  return (
    <QuoteForm
      initial={draft.quote}
      countries={countries}
      weightCategories={weightCategories}
      serviceLevels={serviceLevels}
      onSave={setQuote}
    />
  );
}

function QuoteForm({
  initial,
  countries,
  weightCategories,
  serviceLevels,
  onSave,
}: QuoteStepProps & { initial?: QuoteData; onSave: (q: QuoteData) => void }) {
  const t = useTranslations("BookingFlow");
  const tp = useTranslations("Placeholders");
  // Error keys are dynamic (from zod), so use an untyped view of the translator.
  const tr = t as unknown as (key: string, values?: Record<string, string | number>) => string;
  const format = useFormatter();
  const router = useRouter();
  const params = useSearchParams();

  // Query string (from the home widget) wins over a stored draft.
  const [values, setValues] = useState<QuoteData>(() => ({
    fromCountry: params.get("from") ?? initial?.fromCountry ?? "DE",
    fromPostcode: params.get("fromPostcode") ?? initial?.fromPostcode ?? "",
    toCountry: params.get("to") ?? initial?.toCountry ?? "",
    toPostcode: params.get("toPostcode") ?? initial?.toPostcode ?? "",
    weightMode: initial?.weightMode ?? "category",
    weightCategoryId: params.get("weight") ?? initial?.weightCategoryId ?? "",
    exactWeightKg: initial?.exactWeightKg,
    lengthCm: initial?.lengthCm,
    widthCm: initial?.widthCm,
    heightCm: initial?.heightCm,
    serviceLevel: (params.get("service") as ServiceLevel) ?? initial?.serviceLevel ?? "standard",
  }));
  // Same-country delivery unless the route clearly crosses a border.
  const [scope, setScope] = useState<"domestic" | "international">(() =>
    params.get("scope") === "domestic" || !values.toCountry || values.toCountry === values.fromCountry
      ? "domestic"
      : "international",
  );
  /** What gets validated, priced and saved: domestic routes end in the origin country. */
  const effective: QuoteData = scope === "domestic" ? { ...values, toCountry: values.fromCountry } : values;
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitCount, setSubmitCount] = useState(0);

  const countryName = (code: string) => countries.find((c) => c.code === code)?.name ?? code;
  const set = <K extends keyof QuoteData>(key: K, value: QuoteData[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
  };
  const message = (key: string) => {
    const code = errors[key];
    if (!code) return undefined;
    const country = key === "fromPostcode" ? effective.fromCountry : effective.toCountry;
    return tr(`errors.${code}`, { example: postcodeExample(country) ?? "12345" });
  };

  const validQuote = quoteStepSchema.safeParse(effective);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const result = quoteStepSchema.safeParse(effective);
    setSubmitCount((n) => n + 1);
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    if (result.data.weightMode === "exact") {
      const max = Math.max(...weightCategories.map((w) => w.maxKg));
      if ((result.data.exactWeightKg ?? 0) > max) {
        setErrors({ exactWeightKg: "tooHeavy" });
        return;
      }
    }
    setErrors({});
    onSave(result.data);
    router.push("/book/details", { transitionTypes: ["step-forward"] });
  }

  const order: [string, string][] = (
    [
      "fromCountry",
      "fromPostcode",
      "toCountry",
      "toPostcode",
      "weightCategoryId",
      "exactWeightKg",
      "lengthCm",
      "widthCm",
      "heightCm",
    ] as const
  )
    .filter((key) => errors[key])
    .map((key) => [`quote-${key}`, message(key)!]);

  return (
    <StepLayout
      summary={
        <OrderSummary
          quote={validQuote.success ? validQuote.data : undefined}
          countryName={countryName}
          weightCategories={weightCategories}
        />
      }
    >
      <h1 className="text-h1">{t("quote.title")}</h1>
      <p className="mt-3 max-w-prose text-body-lg text-muted">{t("quote.intro")}</p>

      <form id={FORM_ID} noValidate onSubmit={onSubmit} className="mt-8 space-y-8">
        <ErrorSummary title={t("common.errorSummary")} errors={order} focusKey={submitCount} />

        <fieldset className="min-w-0">
          <legend className="text-h3 text-ink">{t("quote.scope.legend")}</legend>
          <div className="mt-4 inline-flex flex-wrap rounded-card-sm bg-surface-muted p-1 sm:rounded-pill">
            {(["domestic", "international"] as const).map((key) => (
              <label key={key} className="relative">
                <input
                  type="radio"
                  name="scope"
                  value={key}
                  checked={scope === key}
                  onChange={() => {
                    setScope(key);
                    if (key === "international" && values.toCountry === values.fromCountry) set("toCountry", "");
                    setErrors({});
                  }}
                  className="peer sr-only"
                />
                <span className="inline-flex min-h-11 cursor-pointer items-center rounded-pill px-4 text-sm font-semibold text-muted transition-colors duration-(--motion-fast) peer-checked:bg-surface peer-checked:text-ink peer-checked:shadow-card peer-focus-visible:outline-3 peer-focus-visible:outline-focus hover:text-ink">
                  {t(`quote.scope.${key}`)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {scope === "domestic" ? (
          <div className="min-w-0 space-y-4">
            <div className="sm:max-w-[calc(50%-0.5rem)]">
              <SelectField
                id="quote-fromCountry"
                label={t("quote.country")}
                value={values.fromCountry}
                flag={values.fromCountry || undefined}
                onChange={(e) => set("fromCountry", e.target.value)}
                error={message("fromCountry")}
                autoComplete="country"
              >
                <option value="">{t("quote.country")}</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </SelectField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {(["from", "to"] as const).map((dir) => {
                const postcodeKey = `${dir}Postcode` as const;
                const example = postcodeExample(values.fromCountry);
                return (
                  <TextField
                    key={dir}
                    id={`quote-${postcodeKey}`}
                    label={t(`quote.${postcodeKey}`)}
                    value={values[postcodeKey]}
                    onChange={(e) => set(postcodeKey, e.target.value)}
                    hint={example ? t("quote.postcodeHint", { example }) : undefined}
                    placeholder={example ?? tp("postcode")}
                    error={message(postcodeKey)}
                    autoComplete={dir === "from" ? "postal-code" : "off"}
                  />
                );
              })}
            </div>
          </div>
        ) : (
          <>
            {(["from", "to"] as const).map((dir) => {
              const countryKey = `${dir}Country` as const;
              const postcodeKey = `${dir}Postcode` as const;
              return (
                <fieldset key={dir} className="min-w-0">
                  <legend className="text-h3 text-ink">{t(`quote.${dir}`)}</legend>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <SelectField
                      id={`quote-${countryKey}`}
                      label={t("quote.country")}
                      value={values[countryKey]}
                      flag={values[countryKey] || undefined}
                      onChange={(e) => set(countryKey, e.target.value)}
                      error={message(countryKey)}
                      autoComplete={dir === "from" ? "country" : "off"}
                    >
                      <option value="">{t("quote.country")}</option>
                      {countries.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.name}
                        </option>
                      ))}
                    </SelectField>
                    <TextField
                      id={`quote-${postcodeKey}`}
                      label={t("quote.postcode")}
                      value={values[postcodeKey]}
                      onChange={(e) => set(postcodeKey, e.target.value)}
                      hint={
                        postcodeExample(values[countryKey])
                          ? t("quote.postcodeHint", { example: postcodeExample(values[countryKey])! })
                          : undefined
                      }
                      error={message(postcodeKey)}
                      autoComplete={dir === "from" ? "postal-code" : "off"}
                      placeholder={postcodeExample(values[countryKey]) ?? tp("postcode")}
                    />
                  </div>
                </fieldset>
              );
            })}
          </>
        )}

        <fieldset className="min-w-0">
          <legend className="text-h3 text-ink">{t("quote.weight")}</legend>
          {/* Native radios: arrow keys and screen-reader semantics for free. */}
          <div className="mt-4 inline-flex flex-wrap rounded-card-sm bg-surface-muted p-1 sm:rounded-pill">
            {(["category", "exact"] as const).map((mode) => (
              <label key={mode} className="relative">
                <input
                  type="radio"
                  name="weightMode"
                  value={mode}
                  checked={values.weightMode === mode}
                  onChange={() => set("weightMode", mode)}
                  className="peer sr-only"
                />
                <span className="inline-flex min-h-11 cursor-pointer items-center rounded-pill px-4 text-sm font-semibold text-muted transition-colors duration-(--motion-fast) peer-checked:bg-surface peer-checked:text-ink peer-checked:shadow-card peer-focus-visible:outline-3 peer-focus-visible:outline-focus hover:text-ink">
                  {t(mode === "category" ? "quote.byCategory" : "quote.exact")}
                </span>
              </label>
            ))}
          </div>

          {values.weightMode === "category" ? (
            <div className="mt-4">
              <p className={labelClass} id="quote-weight-label">
                {t("quote.byCategory")}
              </p>
              <div
                id="quote-weightCategoryId"
                tabIndex={-1}
                role="radiogroup"
                aria-labelledby="quote-weight-label"
                aria-describedby={errors.weightCategoryId ? "quote-weightCategoryId-error" : undefined}
                className="mt-1.5 flex flex-wrap gap-2 outline-none"
              >
                {weightCategories.map((w) => (
                  <label key={w.id} className="relative">
                    <input
                      type="radio"
                      name="weightCategoryId"
                      value={w.id}
                      checked={values.weightCategoryId === w.id}
                      onChange={() => set("weightCategoryId", w.id)}
                      className="peer sr-only"
                    />
                    <span className="inline-flex min-h-11 cursor-pointer items-center rounded-pill border border-border-strong px-4 text-sm font-semibold text-ink transition-colors duration-(--motion-fast) peer-checked:border-ink peer-checked:bg-ink peer-checked:text-surface peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus hover:border-ink">
                      {t("quote.weightUpTo", { weight: format.number(w.maxKg) })}
                    </span>
                  </label>
                ))}
              </div>
              {errors.weightCategoryId ? (
                <p id="quote-weightCategoryId-error" className="mt-1.5 text-sm font-medium text-error">
                  {message("weightCategoryId")}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(["exactWeightKg", "lengthCm", "widthCm", "heightCm"] as const).map((key) => (
                <TextField
                  key={key}
                  id={`quote-${key}`}
                  placeholder={tp(key === "exactWeightKg" ? "weightKg" : "sizeCm")}
                  label={t(`quote.${key === "exactWeightKg" ? "exactWeight" : key.replace("Cm", "")}` as never)}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step={key === "exactWeightKg" ? 0.1 : 1}
                  value={values[key] ?? ""}
                  onChange={(e) => set(key, e.target.value === "" ? undefined : Number(e.target.value))}
                  error={message(key)}
                />
              ))}
            </div>
          )}
        </fieldset>

        {serviceLevels.length > 1 ? (
          <ChoiceCards
            id="quote-serviceLevel"
            name="serviceLevel"
            legend={<span className="text-h3 text-ink">{t("quote.service")}</span>}
            value={values.serviceLevel}
            onChange={(v) => set("serviceLevel", v as ServiceLevel)}
            choices={serviceLevels.map((level) => ({
              value: level,
              label: t(`quote.services.${level}.title`),
              description: t(`quote.services.${level}.description`),
            }))}
          />
        ) : null}
      </form>

      <StepActions formId={FORM_ID} submitLabel={t("common.continue")} />
    </StepLayout>
  );
}
