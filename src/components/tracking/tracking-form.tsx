"use client";

import { AlertCircle, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import Form from "next/form";
import { useState, type FormEvent } from "react";
import { errorTextClass, helpTextClass, inputClass, labelClass } from "@/components/forms/styles";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/** Tracking search. A GET form: results are shareable/bookmarkable URLs and work without JavaScript. */
export function TrackingForm({ action, defaultValue }: { action: string; defaultValue: string }) {
  const t = useTranslations("Tracking");
  const [error, setError] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const value = String(new FormData(event.currentTarget).get("numbers") ?? "").trim();
    if (!value) {
      event.preventDefault();
      setError(t("errors.required"));
      document.getElementById("tracking-numbers")?.focus();
    }
  }

  return (
    <Form
      action={action}
      onSubmit={onSubmit}
      noValidate
      className="rounded-card border border-border bg-surface p-4 shadow-floating xs:p-5 sm:p-6"
    >
      <label htmlFor="tracking-numbers" className={labelClass}>
        {t("label")}
      </label>
      <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-start">
        <textarea
          id="tracking-numbers"
          name="numbers"
          rows={2}
          defaultValue={defaultValue}
          autoComplete="off"
          spellCheck={false}
          onChange={() => error && setError("")}
          aria-invalid={error ? true : undefined}
          aria-describedby={`tracking-numbers-hint${error ? " tracking-numbers-error" : ""}`}
          className={cn(inputClass, "min-h-12 flex-1 resize-y py-3 uppercase placeholder:normal-case")}
          placeholder="DT1A2B3C4D"
        />
        <Button type="submit" size="lg" className="sm:min-w-40">
          <Search aria-hidden="true" />
          {t("button")}
        </Button>
      </div>
      <p id="tracking-numbers-hint" className={helpTextClass}>
        {t("hint")}
      </p>
      {error ? (
        <p id="tracking-numbers-error" className={errorTextClass}>
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}
    </Form>
  );
}
