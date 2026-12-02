"use client";

import { CreditCard, Landmark, Lock, Pencil, Smartphone, Wallet, type LucideIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Alert } from "@/components/feedback/alert";
import { CheckboxField, ChoiceCards, ErrorSummary } from "@/components/forms/fields";
import { Link, useRouter } from "@/i18n/navigation";
import { submitBooking } from "@/lib/api/booking-actions";
import type { SavedPaymentMethod } from "@/lib/api/account";
import type { PaymentMethod } from "@/lib/api/booking";
import type { WeightCategory } from "@/lib/api/quote";
import { fieldErrors, paymentStepSchema, type Address, type DetailsStep, type QuoteStep } from "@/lib/booking/schema";
import { useBooking } from "./booking-context";
import { OrderSummary, SessionExpired, StepActions, StepLayout, StepSkeleton } from "./shared";
import { Flag } from "@/components/ui/flag";
import { SavedMethodExpiry, SavedMethodName, savedMethodIcons } from "@/components/payments/saved-method";
import { expiryStatus, SAVED_PREFIX } from "@/lib/payments/saved-methods";
import { ProviderPaymentFields, providerFieldId } from "@/components/payments/provider-payment-fields";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  emptyDemoPaymentFields,
  isDemoDecline,
  validateDemoPaymentFields,
  type DemoPaymentFields,
} from "@/lib/payments/demo-fields";

const FORM_ID = "booking-payment";
export const RESULT_KEY = "dt-booking-result";

const methodIcons: Record<string, LucideIcon> = {
  apple_pay: Smartphone,
  google_pay: Smartphone,
  paypal: Wallet,
  card: CreditCard,
  sepa: Landmark,
};

export type PaymentStepProps = {
  countries: { code: string; name: string }[];
  weightCategories: WeightCategory[];
  methods: PaymentMethod[];
  /** Signed-in customer's email, or null for a guest. */
  signedInEmail: string | null;
  /** The signed-in customer's saved methods (empty for guests). */
  savedMethods: SavedPaymentMethod[];
};

/** New methods that can be kept with the provider for next time (Open Question 6). */
const SAVABLE = new Set(["card", "sepa"]);
/** Methods confirmed in the provider's own window / sheet after "Order and pay". */
const WALLETS = new Set(["paypal", "apple_pay", "google_pay"]);
const PROVIDER_FIELD_ORDER: (keyof DemoPaymentFields)[] = [
  "cardNumber",
  "expiry",
  "cvc",
  "cardName",
  "accountHolder",
  "iban",
];

/** Step 3 — review and pay (PAGES.md §2.3, PROJECT_BRIEF §5.2, §312j BGB button wording). */
export function PaymentStep(props: PaymentStepProps) {
  const { draft, hydrated } = useBooking();
  const t = useTranslations("BookingFlow");
  if (!hydrated) return <StepSkeleton label={t("common.loading")} />;
  if (!draft.quote || !draft.details) return <SessionExpired />;
  return <PaymentForm {...props} quote={draft.quote} details={draft.details} />;
}

function PaymentForm({
  countries,
  weightCategories,
  methods,
  signedInEmail,
  savedMethods,
  quote,
  details,
}: PaymentStepProps & { quote: QuoteStep; details: DetailsStep }) {
  const t = useTranslations("BookingFlow");
  const format = useFormatter();
  const router = useRouter();
  const { reset } = useBooking();
  const countryName = (code: string) => countries.find((c) => c.code === code)?.name ?? code;

  // Expired cards can't be charged: they stay in the portal, not at checkout.
  const [now] = useState(() => new Date());
  const usableSaved = savedMethods.filter((m) => expiryStatus(m, now) !== "expired");
  const hiddenExpired = savedMethods.length - usableSaved.length;
  const defaultSaved = usableSaved.find((m) => m.isDefault) ?? usableSaved[0];

  const [paymentMethod, setPaymentMethod] = useState(defaultSaved ? `${SAVED_PREFIX}${defaultSaved.id}` : "");
  const [savePaymentMethod, setSavePaymentMethod] = useState(false); // never pre-ticked
  const canSave = !!signedInEmail && SAVABLE.has(paymentMethod);
  const [earlyStartConsent, setEarlyStartConsent] = useState(false);
  const [newsletter, setNewsletter] = useState(false); // never pre-ticked
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitCount, setSubmitCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<"payment_failed" | "error" | null>(null);
  const failureRef = useRef<HTMLDivElement>(null);

  // Provider form (demo stand-in): card / IBAN details stay in this component's memory only.
  const providerMethod = paymentMethod === "card" || paymentMethod === "sepa" ? paymentMethod : null;
  const [providerFields, setProviderFields] = useState<DemoPaymentFields>(emptyDemoPaymentFields);
  const [providerErrors, setProviderErrors] = useState<Partial<Record<keyof DemoPaymentFields, string>>>({});
  const [walletOpen, setWalletOpen] = useState(false);
  const walletName = WALLETS.has(paymentMethod) ? t(`payment.methods.${paymentMethod}` as never) : "";

  const choosePaymentMethod = (v: string) => {
    setPaymentMethod(v);
    setErrors(({ paymentMethod: _, ...rest }) => rest);
    setProviderErrors({});
  };

  const showFailure = (status: "payment_failed" | "error") => {
    setSubmitting(false);
    setFailure(status);
    requestAnimationFrame(() => failureRef.current?.focus());
  };

  function validate() {
    const payment = paymentStepSchema.safeParse({
      paymentMethod,
      earlyStartConsent,
      newsletter,
      savePaymentMethod: canSave && savePaymentMethod,
    });
    const provider = providerMethod ? validateDemoPaymentFields(providerMethod, providerFields, new Date()) : {};
    setErrors(payment.success ? {} : fieldErrors(payment.error));
    setProviderErrors(provider);
    return payment.success && !Object.keys(provider).length ? payment.data : null;
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (submitting) return;
    setSubmitCount((n) => n + 1);
    setFailure(null);
    if (!validate()) return;
    // Wallets: the provider's window opens first (demo: a dialog), the order follows on approval.
    if (WALLETS.has(paymentMethod)) setWalletOpen(true);
    else void placeOrder();
  }

  async function placeOrder() {
    const payment = validate();
    if (!payment) return;
    setWalletOpen(false);
    setSubmitting(true);
    if (providerMethod === "card" && isDemoDecline(providerFields)) {
      // DEMO: the decline test card shows the "payment failed" state without placing an order.
      await new Promise((resolve) => setTimeout(resolve, 900));
      return showFailure("payment_failed");
    }
    const result = await submitBooking({ quote, details, payment });
    if (result.status === "ok") {
      try {
        sessionStorage.setItem(RESULT_KEY, JSON.stringify(result));
      } catch {
        // storage unavailable: confirmation page falls back to a generic message
      }
      reset();
      router.push(`/book/confirmation`, { transitionTypes: ["step-forward"] });
      return;
    }
    showFailure(result.status);
  }

  const address = (a: Address) => (
    <address className="not-italic">
      {a.name}
      {a.company ? <>, {a.company}</> : null}
      <br />
      {a.street}
      <br />
      <span className="inline-flex items-center gap-1.5">
        <Flag code={a.country} />
        {a.postcode} {a.city}, {countryName(a.country)}
      </span>
    </address>
  );

  const section = (title: string, editHref: "/book" | "/book/details", children: ReactNode) => (
    <div className="flex items-start justify-between gap-4 border-b border-border py-5">
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-muted">{title}</h3>
        <div className="mt-1.5 text-text">{children}</div>
      </div>
      <Link
        href={editHref}
        transitionTypes={["step-back"]}
        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-strong underline-offset-4 hover:underline"
      >
        <Pencil aria-hidden="true" className="size-4" />
        {t("common.edit")}
        <span className="sr-only">: {title}</span>
      </Link>
    </div>
  );

  const errorList: [string, string][] = [
    [usableSaved.length ? "payment-method-saved" : "payment-method", errors.paymentMethod],
    ...PROVIDER_FIELD_ORDER.map((field): [string, string | undefined] => [
      providerFieldId(field),
      providerErrors[field],
    ]),
    ["payment-earlyStart", errors.earlyStartConsent],
  ]
    .filter(([, code]) => code)
    .map(([id, code]) => [id, t(`errors.${code}` as never)]);

  const choices = (group: PaymentMethod["group"]) =>
    methods
      .filter((m) => m.group === group)
      .map((m) => {
        const Icon = methodIcons[m.id] ?? CreditCard;
        return {
          value: m.id,
          label: t(`payment.methods.${m.id}` as never),
          icon: <Icon aria-hidden="true" className="size-5 shrink-0 text-ink" />,
        };
      });

  return (
    <StepLayout
      summary={
        <OrderSummary quote={quote} details={details} countryName={countryName} weightCategories={weightCategories} />
      }
    >
      <h1 className="text-h1">{t("payment.title")}</h1>
      <p className="mt-3 max-w-prose text-body-lg text-muted">{t("payment.intro")}</p>

      <form id={FORM_ID} noValidate onSubmit={onSubmit} className="mt-8 space-y-10">
        <ErrorSummary title={t("common.errorSummary")} errors={errorList} focusKey={submitCount} />

        {failure ? (
          <div ref={failureRef} tabIndex={-1} className="outline-none">
            <Alert
              tone="error"
              title={t(failure === "payment_failed" ? "payment.paymentFailedTitle" : "payment.errorTitle")}
            >
              {t(failure === "payment_failed" ? "payment.paymentFailedText" : "payment.errorText")}
            </Alert>
          </div>
        ) : null}

        <section aria-labelledby="review-title">
          <h2 id="review-title" className="text-h3">
            {t("payment.review")}
          </h2>
          <div className="mt-2">
            {section(
              t("payment.route"),
              "/book",
              <>
                <Flag code={quote.fromCountry} className="mr-1.5 align-[-0.1em]" />
                {quote.fromCountry === quote.toCountry ? (
                  `${t("summary.withinCountry", { country: countryName(quote.fromCountry) })}: ${quote.fromPostcode} → ${quote.toPostcode}`
                ) : (
                  <>
                    {`${countryName(quote.fromCountry)} (${quote.fromPostcode}) → `}
                    <Flag code={quote.toCountry} className="mr-1.5 align-[-0.1em]" />
                    {`${countryName(quote.toCountry)} (${quote.toPostcode})`}
                  </>
                )}
                {" · "}
                {t(`quote.services.${quote.serviceLevel}.title`)}
              </>,
            )}
            {section(
              t("payment.addresses"),
              "/book/details",
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="font-semibold text-ink">{t("details.sender")}</p>
                  {address(details.sender)}
                </div>
                <div>
                  <p className="font-semibold text-ink">{t("details.recipient")}</p>
                  {address(details.recipient)}
                </div>
              </div>,
            )}
            {section(
              t("payment.pickup"),
              "/book/details",
              <>{format.dateTime(new Date(`${details.pickupDate}T12:00:00`), { dateStyle: "full" })}</>,
            )}
            {section(
              t("payment.contact"),
              "/book/details",
              <span className="break-all">
                {details.email} · {details.phone}
              </span>,
            )}
          </div>
        </section>

        {signedInEmail ? (
          <Alert tone="info" title={t("payment.signedIn")} live={false}>
            {t("payment.signedInText", { email: signedInEmail })}
          </Alert>
        ) : (
          <Alert tone="info" title={t("payment.account")} live={false}>
            {t("payment.accountText", { email: details.email })}
          </Alert>
        )}

        <section aria-labelledby="pay-title" className="space-y-6">
          <h2 id="pay-title" className="flex items-center gap-2 text-h3">
            <Lock aria-hidden="true" className="size-5 text-success" />
            {t("payment.paymentMethod")}
          </h2>
          <p className="text-sm text-muted">{t("payment.providerNote")}</p>
          {usableSaved.length ? (
            <div>
              <ChoiceCards
                id="payment-method-saved"
                name="paymentMethod"
                legend={t("payment.savedMethods")}
                value={paymentMethod}
                onChange={choosePaymentMethod}
                error={errors.paymentMethod ? t(`errors.${errors.paymentMethod}` as never) : undefined}
                choices={usableSaved.map((m) => {
                  const Icon = savedMethodIcons[m.type];
                  const status = expiryStatus(m, now);
                  return {
                    value: `${SAVED_PREFIX}${m.id}`,
                    label: <SavedMethodName method={m} />,
                    description: (
                      <>
                        {m.isDefault ? t("payment.savedDefault") : m.holderName}
                        {status !== "none" ? (
                          <>
                            {" · "}
                            <SavedMethodExpiry method={m} status={status} />
                          </>
                        ) : null}
                      </>
                    ),
                    icon: <Icon aria-hidden="true" className="size-5 shrink-0 text-ink" />,
                  };
                })}
              />
              <p className="mt-2 text-sm text-muted">
                {hiddenExpired ? `${t("payment.savedExpiredHidden", { count: hiddenExpired })} ` : null}
                <Link
                  href="/account/payment-methods"
                  className="font-semibold text-brand-strong underline underline-offset-4"
                >
                  {t("payment.manageSaved")}
                </Link>
              </p>
            </div>
          ) : null}
          <ChoiceCards
            id="payment-method"
            name="paymentMethod"
            legend={t("payment.expressPay")}
            columns={3}
            value={paymentMethod}
            onChange={choosePaymentMethod}
            error={
              errors.paymentMethod && !usableSaved.length ? t(`errors.${errors.paymentMethod}` as never) : undefined
            }
            choices={choices("express")}
          />
          <ChoiceCards
            id="payment-method-other"
            name="paymentMethod"
            legend={t("payment.otherMethods")}
            value={paymentMethod}
            onChange={choosePaymentMethod}
            choices={choices("other")}
          />
          {providerMethod ? (
            <ProviderPaymentFields
              method={providerMethod}
              value={providerFields}
              onChange={(field, value) => {
                setProviderFields((v) => ({ ...v, [field]: value }));
                setProviderErrors(({ [field]: _, ...rest }) => rest);
              }}
              errorMessage={(field) =>
                providerErrors[field] ? t(`errors.${providerErrors[field]}` as never) : undefined
              }
            />
          ) : walletName ? (
            <p className="text-sm text-muted">{t("payment.provider.walletNote", { method: walletName })}</p>
          ) : null}
          {canSave ? (
            <CheckboxField
              id="payment-save"
              label={t("payment.saveMethod")}
              hint={t("payment.saveMethodHint")}
              checked={savePaymentMethod}
              onChange={(e) => setSavePaymentMethod(e.target.checked)}
            />
          ) : null}
        </section>

        <section aria-labelledby="legal-title" className="space-y-2">
          <h2 id="legal-title" className="text-h3">
            {t("payment.legal")}
          </h2>
          <p className="text-text">
            {t.rich("payment.termsNotice", {
              terms: (chunks) => (
                <Link href="/terms" className="font-semibold text-brand-strong underline underline-offset-4">
                  {chunks}
                </Link>
              ),
              privacy: (chunks) => (
                <Link href="/privacy" className="font-semibold text-brand-strong underline underline-offset-4">
                  {chunks}
                </Link>
              ),
            })}
          </p>
          <p className="text-text">
            {t.rich("payment.cancellationNotice", {
              link: (chunks) => (
                <Link
                  href="/cancellation-policy"
                  className="font-semibold text-brand-strong underline underline-offset-4"
                >
                  {chunks}
                </Link>
              ),
            })}
          </p>
          <CheckboxField
            id="payment-earlyStart"
            label={t("payment.earlyStart")}
            checked={earlyStartConsent}
            onChange={(e) => {
              setEarlyStartConsent(e.target.checked);
              setErrors(({ earlyStartConsent: _, ...rest }) => rest);
            }}
            error={errors.earlyStartConsent ? t(`errors.${errors.earlyStartConsent}` as never) : undefined}
          />
          <CheckboxField
            id="payment-newsletter"
            label={t("payment.newsletter")}
            checked={newsletter}
            onChange={(e) => setNewsletter(e.target.checked)}
          />
        </section>
      </form>

      {/* §312j BGB: the order button must state clearly that ordering costs money. */}
      <StepActions
        formId={FORM_ID}
        backHref="/book/details"
        submitLabel={submitting ? t("payment.submitting") : t("payment.submit")}
        submitting={submitting}
        icon="none"
      />

      <ConfirmDialog
        open={walletOpen}
        tone="default"
        title={t("payment.provider.walletTitle", { method: walletName })}
        confirmLabel={t("payment.provider.walletConfirm")}
        cancelLabel={t("payment.provider.walletCancel")}
        onConfirm={() => void placeOrder()}
        onClose={() => setWalletOpen(false)}
      >
        {t("payment.provider.walletText", { method: walletName })}
      </ConfirmDialog>
    </StepLayout>
  );
}
