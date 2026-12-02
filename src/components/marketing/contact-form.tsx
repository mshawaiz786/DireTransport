"use client";

import { useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, useState } from "react";
import { Alert } from "@/components/feedback/alert";
import { ErrorSummary, SelectField, TextareaField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import type { AuthState } from "@/lib/api/auth-actions";
import { sendContactMessage } from "@/lib/api/contact-actions";

const TOPICS = ["booking", "tracking", "damage", "invoice", "business", "other"] as const;
const initial: AuthState = { status: "idle" };

/** Contact form with error summary, inline errors, success state and a honeypot. */
export function ContactForm({ defaultTopic = "" }: { defaultTopic?: (typeof TOPICS)[number] | "" }) {
  const t = useTranslations("Contact.form");
  const tp = useTranslations("Placeholders");
  const tr = t as unknown as (key: string, values?: Record<string, string>) => string;
  const [state, action, pending] = useActionState(sendContactMessage, initial);
  const successRef = useRef<HTMLDivElement>(null);
  const [submitCount, setSubmitCount] = useState(0);

  useEffect(() => {
    if (state.status === "success") successRef.current?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={successRef} tabIndex={-1} className="outline-none">
        <Alert tone="success" title={t("successTitle")}>
          {tr("successText", { email: state.values?.email ?? "" })}
        </Alert>
      </div>
    );
  }

  const err = (name: string) => (state.fieldErrors?.[name] ? tr(`errors.${state.fieldErrors[name]}`) : undefined);
  const order = ["name", "email", "topic", "message"]
    .filter((n) => state.fieldErrors?.[n])
    .map((n) => [`contact-${n}`, err(n)!] as [string, string]);

  return (
    <form action={action} onSubmit={() => setSubmitCount((n) => n + 1)} noValidate className="space-y-4">
      <ErrorSummary title={t("errorSummary")} errors={order} focusKey={state.status === "error" ? submitCount : 0} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="contact-name"
          placeholder={tp("name")}
          name="name"
          autoComplete="name"
          label={t("name")}
          defaultValue={state.values?.name}
          error={err("name")}
        />
        <TextField
          id="contact-email"
          placeholder={tp("email")}
          name="email"
          type="email"
          autoComplete="email"
          label={t("email")}
          defaultValue={state.values?.email}
          error={err("email")}
        />
        <SelectField
          id="contact-topic"
          name="topic"
          label={t("topic")}
          defaultValue={state.values?.topic ?? defaultTopic}
          error={err("topic")}
        >
          <option value="">{t("chooseTopic")}</option>
          {TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {t(`topics.${topic}`)}
            </option>
          ))}
        </SelectField>
        <TextField
          id="contact-trackingNumber"
          placeholder={tp("trackingNumber")}
          name="trackingNumber"
          label={t("trackingNumber")}
          optionalLabel={t("optional")}
          defaultValue={state.values?.trackingNumber}
        />
        <TextField
          id="contact-company"
          placeholder={tp("company")}
          name="company"
          autoComplete="organization"
          className="sm:col-span-2"
          label={t("company")}
          optionalLabel={t("optional")}
          defaultValue={state.values?.company}
        />
        <TextareaField
          id="contact-message"
          placeholder={tp("message")}
          name="message"
          rows={5}
          className="sm:col-span-2"
          label={t("message")}
          defaultValue={state.values?.message}
          error={err("message")}
        />
      </div>
      {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p className="text-sm text-muted">{t("privacyNote")}</p>
      <Button type="submit" size="lg" loading={pending}>
        {t("submit")}
      </Button>
    </form>
  );
}
