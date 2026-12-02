"use client";

import { Building2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import {
  CheckboxField,
  ChoiceCards,
  ErrorSummary,
  SelectField,
  TextareaField,
  TextField,
} from "@/components/forms/fields";
import { useRouter } from "@/i18n/navigation";
import type { PickupSlot } from "@/lib/api/booking";
import type { WeightCategory } from "@/lib/api/quote";
import { needsCustoms, postcodeExample } from "@/lib/booking/postcodes";
import {
  detailsStepSchema,
  fieldErrors,
  type Address,
  type DetailsStep as DetailsData,
  type QuoteStep,
} from "@/lib/booking/schema";
import { useBooking } from "./booking-context";
import { OrderSummary, SessionExpired, StepActions, StepLayout, StepSkeleton } from "./shared";
import { Flag } from "@/components/ui/flag";

const FORM_ID = "booking-details";
const CUSTOMS_REASONS = ["gift", "sale", "documents", "return", "other"] as const;

export type DetailsStepProps = {
  countries: { code: string; name: string }[];
  weightCategories: WeightCategory[];
  slots: PickupSlot[];
  /** Earliest pickup date (YYYY-MM-DD), computed on the server. */
  minPickupDate: string;
};

/** Step 2 — everything about the shipment on ONE page (PAGES.md §2.2). */
export function DetailsStep(props: DetailsStepProps) {
  const { draft, hydrated, setDetails } = useBooking();
  const t = useTranslations("BookingFlow");
  if (!hydrated) return <StepSkeleton label={t("common.loading")} />;
  if (!draft.quote) return <SessionExpired />;
  return <DetailsForm {...props} quote={draft.quote} initial={draft.details} onSave={setDetails} />;
}

const emptyAddress = (country: string, postcode: string): Address => ({
  name: "",
  company: "",
  street: "",
  postcode,
  city: "",
  country,
  phone: "",
});

function DetailsForm({
  countries,
  weightCategories,
  slots,
  minPickupDate,
  quote,
  initial,
  onSave,
}: DetailsStepProps & { quote: QuoteStep; initial?: DetailsData; onSave: (d: DetailsData) => void }) {
  const t = useTranslations("BookingFlow");
  const tp = useTranslations("Placeholders");
  // Error keys are dynamic (from zod), so use an untyped view of the translator.
  const tr = t as unknown as (key: string, values?: Record<string, string | number>) => string;
  const router = useRouter();
  const countryName = (code: string) => countries.find((c) => c.code === code)?.name ?? code;

  const [values, setValues] = useState<DetailsData>(() => {
    const base: DetailsData = initial ?? {
      sender: emptyAddress(quote.fromCountry, quote.fromPostcode),
      recipient: emptyAddress(quote.toCountry, quote.toPostcode),
      pickupDate: minPickupDate,
      pickupSlot: "",
      contents: "",
      declaredValue: undefined as unknown as number,
      extraInsurance: false,
      customsTariffCode: "",
      customsReason: "",
      email: "",
      phone: "",
      isBusiness: false,
      companyName: "",
      vatId: "",
      poReference: "",
      leitwegId: "",
      billingSameAsSender: true, // WCAG 3.3.7: don't make people type the same thing twice
      billing: undefined,
    };
    // Route data from step 1 always wins (the user may have gone back and changed it).
    return {
      ...base,
      sender: { ...base.sender, country: quote.fromCountry },
      recipient: { ...base.recipient, country: quote.toCountry },
    };
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitCount, setSubmitCount] = useState(0);
  const customs = needsCustoms(quote.fromCountry, quote.toCountry);

  const clear = (key: string) => errors[key] && setErrors(({ [key]: _, ...rest }) => rest);
  /** Drops the errors of fields that are no longer shown (e.g. billing address after "same as sender"). */
  const clearFields = (keys: (key: string) => boolean) =>
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => !keys(key))));
  const set = <K extends keyof DetailsData>(key: K, value: DetailsData[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    clear(key);
  };
  const setAddress = (who: "sender" | "recipient" | "billing", key: keyof Address, value: string) => {
    setValues((v) => ({ ...v, [who]: { ...(v[who] ?? emptyAddress("", "")), [key]: value } }));
    clear(`${who}.${key}`);
  };
  const message = (key: string) => {
    const code = errors[key];
    if (!code) return undefined;
    const country = key.startsWith("recipient")
      ? quote.toCountry
      : key.startsWith("sender")
        ? quote.fromCountry
        : (values.billing?.country ?? "");
    return tr(`errors.${code}`, { example: postcodeExample(country) ?? "12345" });
  };

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitCount((n) => n + 1);
    const result = detailsStepSchema.safeParse(values);
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    onSave(result.data);
    router.push("/book/payment", { transitionTypes: ["step-forward"] });
  }

  const addressFields = (who: "sender" | "recipient" | "billing", lockedCountry?: string) => {
    const address = (values[who] ?? emptyAddress("", "")) as Address;
    const id = (key: string) => `details-${who}-${key}`;
    const ac = who === "recipient" ? "shipping" : who === "billing" ? "billing" : "section-sender";
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id={id("name")}
          placeholder={tp("name")}
          label={t("details.name")}
          autoComplete={`${ac} name`}
          value={address.name}
          onChange={(e) => setAddress(who, "name", e.target.value)}
          error={message(`${who}.name`)}
        />
        <TextField
          id={id("company")}
          placeholder={tp("company")}
          label={t("details.company")}
          optionalLabel={t("common.optional")}
          autoComplete={`${ac} organization`}
          value={address.company ?? ""}
          onChange={(e) => setAddress(who, "company", e.target.value)}
        />
        <TextField
          id={id("street")}
          placeholder={tp("street")}
          className="sm:col-span-2"
          label={t("details.street")}
          autoComplete={`${ac} street-address`}
          value={address.street}
          onChange={(e) => setAddress(who, "street", e.target.value)}
          error={message(`${who}.street`)}
        />
        <TextField
          id={id("postcode")}
          placeholder={(lockedCountry && postcodeExample(lockedCountry)) || tp("postcode")}
          label={t("details.postcode")}
          autoComplete={`${ac} postal-code`}
          value={address.postcode}
          onChange={(e) => setAddress(who, "postcode", e.target.value)}
          error={message(`${who}.postcode`)}
        />
        <TextField
          id={id("city")}
          placeholder={tp("city")}
          label={t("details.city")}
          autoComplete={`${ac} address-level2`}
          value={address.city}
          onChange={(e) => setAddress(who, "city", e.target.value)}
          error={message(`${who}.city`)}
        />
        {lockedCountry ? (
          <div className="sm:col-span-2">
            <p className="text-sm font-semibold text-ink">{t("details.country")}</p>
            <p className="mt-1.5 flex items-center gap-2 text-body text-text">
              <Flag code={lockedCountry} />
              {countryName(lockedCountry)}
            </p>
          </div>
        ) : (
          <SelectField
            id={id("country")}
            className="sm:col-span-2"
            label={t("details.country")}
            autoComplete={`${ac} country`}
            value={address.country}
            flag={address.country || undefined}
            onChange={(e) => setAddress(who, "country", e.target.value)}
            error={message(`${who}.country`)}
          >
            <option value="">{t("details.country")}</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </SelectField>
        )}
      </div>
    );
  };

  // Error summary entries in visual order.
  const fieldOrder = [
    "sender.name",
    "sender.street",
    "sender.postcode",
    "sender.city",
    "recipient.name",
    "recipient.street",
    "recipient.postcode",
    "recipient.city",
    "pickupDate",
    "pickupSlot",
    "contents",
    "declaredValue",
    "customsReason",
    "email",
    "phone",
    "companyName",
    "vatId",
    "billing.name",
    "billing.street",
    "billing.postcode",
    "billing.city",
    "billing.country",
  ];
  const summary: [string, string][] = fieldOrder
    .filter((key) => errors[key])
    .map((key) => {
      // Prefix address errors with their section so identical messages stay distinguishable.
      const section = key.split(".")[0];
      const prefix = ["sender", "recipient", "billing"].includes(section) ? `${tr(`details.${section}`)}: ` : "";
      return [`details-${key.replace(".", "-")}`, `${prefix}${message(key)}`];
    });

  return (
    <StepLayout
      summary={
        <OrderSummary
          quote={quote}
          details={values.extraInsurance ? { ...values, extraInsurance: true } : undefined}
          countryName={countryName}
          weightCategories={weightCategories}
        />
      }
    >
      <h1 className="text-h1">{t("details.title")}</h1>
      <p className="mt-3 max-w-prose text-body-lg text-muted">{t("details.intro")}</p>

      <form id={FORM_ID} noValidate onSubmit={onSubmit} className="mt-8 space-y-10">
        <ErrorSummary title={t("common.errorSummary")} errors={summary} focusKey={submitCount} />

        <fieldset className="min-w-0">
          <legend className="text-h3 text-ink">{t("details.sender")}</legend>
          <div className="mt-4">{addressFields("sender", quote.fromCountry)}</div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="text-h3 text-ink">{t("details.recipient")}</legend>
          <div className="mt-4">{addressFields("recipient", quote.toCountry)}</div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="text-h3 text-ink">{t("details.pickup")}</legend>
          <div className="mt-4 grid gap-6">
            <TextField
              id="details-pickupDate"
              type="date"
              className="sm:max-w-xs"
              label={t("details.pickupDate")}
              hint={t("details.pickupDateHint")}
              min={minPickupDate}
              value={values.pickupDate}
              onChange={(e) => set("pickupDate", e.target.value)}
              error={message("pickupDate")}
            />
            <ChoiceCards
              id="details-pickupSlot"
              name="pickupSlot"
              legend={t("details.pickupSlot")}
              value={values.pickupSlot}
              onChange={(v) => set("pickupSlot", v)}
              error={message("pickupSlot")}
              choices={slots.map((slot) => ({
                value: slot.id,
                label: t("details.slot", { from: slot.from, to: slot.to }),
              }))}
            />
          </div>
        </fieldset>

        <fieldset className="min-w-0">
          <legend className="text-h3 text-ink">{t("details.contentsHeading")}</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextareaField
              id="details-contents"
              placeholder={tp("contents")}
              className="sm:col-span-2"
              label={t("details.contents")}
              hint={t("details.contentsHint")}
              rows={2}
              value={values.contents}
              onChange={(e) => set("contents", e.target.value)}
              error={message("contents")}
            />
            <TextField
              id="details-declaredValue"
              placeholder={tp("amount")}
              type="number"
              inputMode="decimal"
              min={1}
              label={t("details.declaredValue")}
              hint={t("details.declaredValueHint")}
              value={Number.isFinite(values.declaredValue) ? values.declaredValue : ""}
              onChange={(e) =>
                set("declaredValue", e.target.value === "" ? (undefined as unknown as number) : Number(e.target.value))
              }
              error={message("declaredValue")}
            />
            <CheckboxField
              id="details-extraInsurance"
              className="sm:col-span-2"
              label={t("details.extraInsurance")}
              hint={t("details.extraInsuranceHint")}
              checked={values.extraInsurance}
              onChange={(e) => set("extraInsurance", e.target.checked)}
            />
          </div>
        </fieldset>

        {customs ? (
          <fieldset className="min-w-0 rounded-card border border-border p-5 sm:p-6">
            <legend className="px-2 text-h3 text-ink">{t("details.customs")}</legend>
            <p className="text-muted">{t("details.customsIntro")}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <SelectField
                id="details-customsReason"
                label={t("details.customsReason")}
                value={values.customsReason}
                onChange={(e) => set("customsReason", e.target.value)}
                error={message("customsReason")}
              >
                <option value="">{t("details.customsReason")}</option>
                {CUSTOMS_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {t(`details.customsReasons.${reason}`)}
                  </option>
                ))}
              </SelectField>
              <TextField
                id="details-customsTariffCode"
                placeholder={tp("tariffCode")}
                label={t("details.tariffCode")}
                optionalLabel={t("common.optional")}
                value={values.customsTariffCode}
                onChange={(e) => set("customsTariffCode", e.target.value)}
              />
            </div>
          </fieldset>
        ) : null}

        <fieldset className="min-w-0">
          <legend className="text-h3 text-ink">{t("details.contact")}</legend>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextField
              id="details-email"
              placeholder={tp("email")}
              type="email"
              autoComplete="email"
              inputMode="email"
              label={t("details.email")}
              hint={t("details.emailHint")}
              value={values.email}
              onChange={(e) => set("email", e.target.value)}
              error={message("email")}
            />
            <TextField
              id="details-phone"
              placeholder={tp("phone")}
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              label={t("details.contactPhone")}
              hint={t("details.phoneHint")}
              value={values.phone}
              onChange={(e) => set("phone", e.target.value)}
              error={message("phone")}
            />
          </div>
        </fieldset>

        <div className="rounded-card border border-border p-5 sm:p-6">
          <CheckboxField
            id="details-isBusiness"
            label={
              <span className="inline-flex items-center gap-2 font-semibold">
                <Building2 aria-hidden="true" className="size-5 text-brand-strong" />
                {t("details.business")}
              </span>
            }
            hint={t("details.businessHint")}
            checked={values.isBusiness}
            onChange={(e) => {
              set("isBusiness", e.target.checked);
              if (!e.target.checked) clearFields((key) => key === "companyName" || key === "vatId");
            }}
          />
          {values.isBusiness ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <TextField
                id="details-companyName"
                placeholder={tp("company")}
                autoComplete="organization"
                label={t("details.companyName")}
                value={values.companyName}
                onChange={(e) => set("companyName", e.target.value)}
                error={message("companyName")}
              />
              <TextField
                id="details-vatId"
                placeholder={tp("vatId")}
                label={t("details.vatId")}
                optionalLabel={t("common.optional")}
                hint={t("details.vatIdHint")}
                value={values.vatId}
                onChange={(e) => set("vatId", e.target.value.toUpperCase())}
                error={message("vatId")}
              />
              <TextField
                id="details-poReference"
                placeholder={tp("poReference")}
                label={t("details.poReference")}
                optionalLabel={t("common.optional")}
                value={values.poReference}
                onChange={(e) => set("poReference", e.target.value)}
              />
              {quote.fromCountry === "DE" ? (
                <TextField
                  id="details-leitwegId"
                  placeholder={tp("leitwegId")}
                  label={t("details.leitwegId")}
                  optionalLabel={t("common.optional")}
                  hint={t("details.leitwegIdHint")}
                  value={values.leitwegId}
                  onChange={(e) => set("leitwegId", e.target.value)}
                />
              ) : null}
            </div>
          ) : null}
        </div>

        <fieldset className="min-w-0">
          <legend className="text-h3 text-ink">{t("details.billing")}</legend>
          <CheckboxField
            id="details-billingSameAsSender"
            className="mt-2"
            label={t("details.billingSame")}
            checked={values.billingSameAsSender}
            onChange={(e) => {
              set("billingSameAsSender", e.target.checked);
              if (e.target.checked) clearFields((key) => key.startsWith("billing."));
            }}
          />
          {!values.billingSameAsSender ? <div className="mt-4">{addressFields("billing")}</div> : null}
        </fieldset>
      </form>

      <StepActions formId={FORM_ID} backHref="/book" submitLabel={t("common.continue")} />
    </StepLayout>
  );
}
