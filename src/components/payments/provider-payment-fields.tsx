"use client";

import { Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { TextField } from "@/components/forms/fields";
import {
  DEMO_CARD_DECLINED,
  DEMO_CARD_OK,
  formatCardNumber,
  formatExpiry,
  formatIban,
  type DemoPaymentFields,
} from "@/lib/payments/demo-fields";

/** Field ids, also used by the error summary. */
export const providerFieldId = (field: keyof DemoPaymentFields) => `payment-${field}`;

/**
 * Where the payment provider's embedded form goes (Open Question 6).
 * DEMO: our own inputs stand in for the provider's iframe so the flow can be tried end to end.
 * Nothing typed here leaves the browser. Replace the inputs with the provider's component.
 */
export function ProviderPaymentFields({
  method,
  value,
  onChange,
  errorMessage,
}: {
  method: "card" | "sepa";
  value: DemoPaymentFields;
  onChange: (field: keyof DemoPaymentFields, value: string) => void;
  errorMessage: (field: keyof DemoPaymentFields) => string | undefined;
}) {
  const t = useTranslations("BookingFlow.payment.provider");
  const field = (key: keyof DemoPaymentFields) => ({
    id: providerFieldId(key),
    value: value[key],
    error: errorMessage(key),
  });

  return (
    <div className="rounded-card-sm border border-border-strong bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-semibold text-ink">
          <Lock aria-hidden="true" className="size-4 text-success" />
          {t(method === "card" ? "cardTitle" : "sepaTitle")}
        </p>
        <span className="rounded-pill bg-tint px-2.5 py-0.5 text-xs font-semibold text-muted">{t("demoBadge")}</span>
      </div>

      {method === "card" ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            {...field("cardNumber")}
            className="sm:col-span-2"
            label={t("cardNumber")}
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="1234 1234 1234 1234"
            onChange={(e) => onChange("cardNumber", formatCardNumber(e.target.value))}
          />
          <TextField
            {...field("expiry")}
            label={t("expiry")}
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder={t("expiryPlaceholder")}
            onChange={(e) => onChange("expiry", formatExpiry(e.target.value))}
          />
          <TextField
            {...field("cvc")}
            label={t("cvc")}
            hint={t("cvcHint")}
            inputMode="numeric"
            autoComplete="cc-csc"
            maxLength={4}
            placeholder="123"
            onChange={(e) => onChange("cvc", e.target.value.replace(/\D/g, ""))}
          />
          <TextField
            {...field("cardName")}
            className="sm:col-span-2"
            label={t("cardName")}
            autoComplete="cc-name"
            onChange={(e) => onChange("cardName", e.target.value)}
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField
            {...field("accountHolder")}
            label={t("accountHolder")}
            autoComplete="name"
            onChange={(e) => onChange("accountHolder", e.target.value)}
          />
          <TextField
            {...field("iban")}
            label={t("iban")}
            autoComplete="off"
            spellCheck={false}
            placeholder="DE00 0000 0000 0000 0000 00"
            onChange={(e) => onChange("iban", formatIban(e.target.value))}
          />
          <p className="text-sm text-muted sm:col-span-2">{t("sepaMandate")}</p>
        </div>
      )}

      <p className="mt-4 text-sm text-muted">
        {method === "card" ? t("cardDemoHint", { ok: DEMO_CARD_OK, declined: DEMO_CARD_DECLINED }) : t("sepaDemoHint")}
      </p>
    </div>
  );
}
