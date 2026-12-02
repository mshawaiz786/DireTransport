"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect, useRef } from "react";
import { Alert } from "@/components/feedback/alert";
import { TextareaField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import type { AuthState } from "@/lib/api/auth-actions";
import { submitWithdrawal } from "@/lib/api/legal-actions";

const initial: AuthState = { status: "idle" };

/** Online withdrawal form (Widerrufsformular). */
export function WithdrawalForm() {
  const t = useTranslations("Legal.withdrawal");
  const tp = useTranslations("Placeholders");
  const tr = t as unknown as (key: string, values?: Record<string, string>) => string;
  const [state, action, pending] = useActionState(submitWithdrawal, initial);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.status === "success") ref.current?.focus();
  }, [state]);
  if (state.status === "success") {
    return (
      <div ref={ref} tabIndex={-1} className="outline-none">
        <Alert tone="success" title={t("successTitle")}>
          {tr("successText", { email: state.values?.email ?? "" })}
        </Alert>
      </div>
    );
  }
  const err = (n: string) => (state.fieldErrors?.[n] ? tr(`errors.${state.fieldErrors[n]}`) : undefined);
  return (
    <form action={action} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="w-name"
          placeholder={tp("name")}
          name="name"
          autoComplete="name"
          label={t("name")}
          defaultValue={state.values?.name}
          error={err("name")}
        />
        <TextField
          id="w-email"
          placeholder={tp("email")}
          name="email"
          type="email"
          autoComplete="email"
          label={t("email")}
          defaultValue={state.values?.email}
          error={err("email")}
        />
        <TextareaField
          id="w-address"
          placeholder={tp("fullAddress")}
          name="address"
          rows={2}
          className="sm:col-span-2"
          autoComplete="street-address"
          label={t("address")}
          defaultValue={state.values?.address}
          error={err("address")}
        />
        <TextField
          id="w-order"
          placeholder={tp("trackingNumber")}
          name="order"
          label={t("order")}
          hint={t("orderHint")}
          defaultValue={state.values?.order}
          error={err("order")}
        />
        <TextField
          id="w-orderedOn"
          name="orderedOn"
          type="date"
          label={t("orderedOn")}
          defaultValue={state.values?.orderedOn}
          error={err("orderedOn")}
        />
      </div>
      <p className="text-text">{t("statement")}</p>
      <Button type="submit" size="lg" loading={pending}>
        {t("submit")}
      </Button>
    </form>
  );
}
