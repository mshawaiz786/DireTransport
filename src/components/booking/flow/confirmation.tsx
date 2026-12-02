"use client";

import { CheckCircle2, Copy, Download, FileText, KeyRound, Package, Printer, Radar } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { toast } from "@/components/feedback/toast";
import { Button, buttonVariants } from "@/components/ui/button";
import { DocumentActions } from "@/components/ui/document-actions";
import { IconCircle } from "@/components/ui/icon-circle";
import { Link } from "@/i18n/navigation";
import type { BookingResult } from "@/lib/api/booking";
import { StepSkeleton } from "./shared";
import { RESULT_KEY } from "./payment-step";

type Result = Extract<BookingResult, { status: "ok" }>;

/** Confirmation (PAGES.md §2.4): success layout, tracking number, next steps, account prompt. */
export function Confirmation() {
  const t = useTranslations("BookingFlow");
  const [result, setResult] = useState<Result | null | undefined>(undefined);

  useEffect(() => {
    let value: Result | null = null;
    try {
      const raw = sessionStorage.getItem(RESULT_KEY);
      value = raw ? (JSON.parse(raw) as Result) : null;
    } catch {
      value = null;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser-only storage
    setResult(value);
  }, []);

  if (result === undefined) return <StepSkeleton label={t("common.loading")} />;
  if (!result) {
    return (
      <EmptyState
        icon={Package}
        headingLevel="h2"
        title={t("confirmation.noBooking")}
        action={
          <Link href="/book" className={buttonVariants()}>
            {t("confirmation.bookAnother")}
          </Link>
        }
      />
    );
  }
  return <ConfirmationView result={result} />;
}

function ConfirmationView({ result }: { result: Result }) {
  const t = useTranslations("BookingFlow.confirmation");
  const tDocs = useTranslations("Common.documents");
  const format = useFormatter();
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the success heading so screen-reader users hear the outcome.
  useEffect(() => headingRef.current?.focus(), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(result.trackingNumber);
      toast({ tone: "success", title: t("copied") });
    } catch {
      toast({ tone: "error", title: t("copyFailed") });
    }
  }

  const steps = [
    { key: "label", icon: Printer },
    { key: "pickup", icon: Package },
    { key: "track", icon: Radar },
  ] as const;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="text-center">
        <span className="inline-flex size-16 items-center justify-center rounded-pill bg-success-soft text-success motion-safe:animate-[reveal-scale_var(--motion-slow)_var(--ease-spring)_both]">
          <CheckCircle2 aria-hidden="true" className="size-9" />
        </span>
        <h1 ref={headingRef} tabIndex={-1} className="mt-6 text-h1 outline-none">
          {t("title")}
        </h1>
        <p className="mt-3 text-body-lg text-muted">{t("intro", { email: result.email })}</p>
      </div>

      <div className="mt-10 rounded-card border border-border bg-tint p-6 text-center sm:p-8">
        <p className="text-sm font-semibold text-muted">{t("trackingNumber")}</p>
        <p className="mt-2 text-h2 tracking-wider break-all tabular-nums">{result.trackingNumber}</p>
        <p className="mt-2 text-sm text-muted">
          {t("total", { amount: format.number(result.totalMinor / 100, { style: "currency", currency: "EUR" }) })}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button variant="secondary" onClick={copy}>
            <Copy aria-hidden="true" />
            {t("copy")}
          </Button>
          <Link
            href={{ pathname: "/tracking", query: { numbers: result.trackingNumber } }}
            className={buttonVariants()}
          >
            <Radar aria-hidden="true" />
            {t("trackButton")}
          </Link>
        </div>
      </div>

      <section aria-labelledby="next-steps" className="mt-12">
        <h2 id="next-steps" className="text-h3">
          {t("nextSteps")}
        </h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {steps.map(({ key, icon }, i) => (
            <li key={key} className="rounded-card border border-border p-5">
              <IconCircle icon={icon} tone={i === 0 ? "brand" : "ink"} size="sm" />
              <h3 className="mt-4 font-semibold text-ink">{t(`steps.${key}.title`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(`steps.${key}.text`)}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {[
            { key: "label", doc: result.documents?.label, label: t("downloadLabel"), icon: "download", Icon: Download },
            {
              key: "invoice",
              doc: result.documents?.invoice,
              label: t("downloadInvoice"),
              icon: "file",
              Icon: FileText,
            },
          ].map(({ key, doc, label, icon, Icon }) =>
            doc ? (
              <DocumentActions
                key={key}
                kind={key as "label" | "invoice"}
                id={doc.id}
                params={doc.params}
                label={label}
                name={`${tDocs(key as "label" | "invoice")} ${result.trackingNumber}`}
                icon={icon as "download" | "file"}
              />
            ) : (
              // Not ready yet (e.g. the invoice is still being generated): it follows by email.
              <Button key={key} variant="secondary" disabled>
                <Icon aria-hidden="true" />
                {label}
              </Button>
            ),
          )}
        </div>
        <p className="mt-2 text-sm text-muted">{t("documentsNote")}</p>
      </section>

      <section aria-labelledby="account-title" className="mt-12 rounded-card border border-border p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <IconCircle icon={KeyRound} tone="tint" />
          <div className="min-w-0">
            <h2 id="account-title" className="text-h3">
              {t("account.title")}
            </h2>
            <p className="mt-2 text-muted">{t("account.text", { email: result.email })}</p>
            <Link href="/login" className={buttonVariants({ variant: "secondary", className: "mt-4" })}>
              {t("account.button")}
            </Link>
          </div>
        </div>
      </section>

      <div className="mt-10 text-center">
        <Link href="/book" className={buttonVariants({ variant: "ghost" })}>
          {t("bookAnother")}
        </Link>
      </div>
    </div>
  );
}
