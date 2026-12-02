"use client";

import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { errorTextClass, helpTextClass, inputClass, labelClass } from "./styles";

/**
 * Password input with show/hide (WCAG 3.3.8: paste and password managers allowed,
 * no copy blocking). Use autoComplete="current-password" or "new-password".
 */
export function PasswordField({
  id,
  label,
  hint,
  error,
  className,
  ...props
}: { id: string; label: ReactNode; hint?: ReactNode; error?: string; className?: string } & Omit<
  ComponentProps<"input">,
  "id" | "type"
>) {
  const t = useTranslations("Auth");
  const [visible, setVisible] = useState(false);
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          spellCheck={false}
          className={cn(inputClass, "pr-14")}
          {...props}
        />
        <button
          type="button"
          aria-pressed={visible}
          aria-controls={id}
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 right-1 my-auto inline-flex size-11 items-center justify-center rounded-pill text-muted hover:bg-surface-muted hover:text-ink"
        >
          {visible ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
          <span className="sr-only">{t("showPassword")}</span>
        </button>
      </div>
      {hint ? (
        <p id={`${id}-hint`} className={helpTextClass}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className={errorTextClass}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
