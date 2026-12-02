"use client";

import { AlertCircle } from "lucide-react";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { errorTextClass, helpTextClass, inputClass, labelClass, selectClass } from "./styles";
import { Flag } from "@/components/ui/flag";

/**
 * Form system (DESIGN_GUIDELINES §11). Every field has a visible label, optional hint,
 * and an inline error wired with aria-invalid + aria-describedby. Errors say how to fix
 * the problem. Use with <ErrorSummary> at the top of the form.
 */

type FieldBaseProps = {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  /** Visually marks optional fields instead of required ones (fewer marks, calmer forms). */
  optionalLabel?: string;
  className?: string;
};

function describedBy(id: string, hint?: ReactNode, error?: string) {
  return [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
}

function FieldMessages({ id, hint, error }: { id: string; hint?: ReactNode; error?: string }) {
  return (
    <>
      {hint ? (
        <p id={`${id}-hint`} className={helpTextClass}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className={errorTextClass}>
          <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}
    </>
  );
}

function FieldLabel({ id, label, optionalLabel }: { id: string; label: ReactNode; optionalLabel?: string }) {
  return (
    <label htmlFor={id} className={labelClass}>
      {label}
      {optionalLabel ? <span className="ml-1 font-normal text-muted">({optionalLabel})</span> : null}
    </label>
  );
}

/** React 19: `ref` is a normal prop, no forwardRef needed. */
export function TextField({
  id,
  label,
  hint,
  error,
  optionalLabel,
  className,
  ref,
  ...props
}: FieldBaseProps & Omit<ComponentProps<"input">, "id">) {
  return (
    <div className={cn("min-w-0", className)}>
      <FieldLabel id={id} label={label} optionalLabel={optionalLabel} />
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(inputClass, "mt-1.5")}
        {...props}
      />
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}

export function SelectField({
  id,
  label,
  hint,
  error,
  optionalLabel,
  className,
  children,
  flag,
  ...props
}: FieldBaseProps &
  Omit<ComponentProps<"select">, "id"> & {
    /** Country code: shows that country's flag inside the field (country selects). */
    flag?: string;
  }) {
  return (
    <div className={cn("min-w-0", className)}>
      <FieldLabel id={id} label={label} optionalLabel={optionalLabel} />
      <div className="relative mt-1.5">
        {flag ? (
          <Flag code={flag} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-lg" />
        ) : null}
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className={cn(selectClass, flag && "pl-12")}
          {...props}
        >
          {children}
        </select>
      </div>
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}

export function TextareaField({
  id,
  label,
  hint,
  error,
  optionalLabel,
  className,
  ...props
}: FieldBaseProps & Omit<ComponentProps<"textarea">, "id">) {
  return (
    <div className={cn("min-w-0", className)}>
      <FieldLabel id={id} label={label} optionalLabel={optionalLabel} />
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(inputClass, "mt-1.5 min-h-24 resize-y py-3")}
        {...props}
      />
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}

/** Checkbox with a 24px box and a ≥44px tall tap area. Required consent boxes are never pre-ticked. */
export function CheckboxField({
  id,
  label,
  hint,
  error,
  className,
  ...props
}: Omit<FieldBaseProps, "optionalLabel"> & Omit<ComponentProps<"input">, "id" | "type">) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex min-h-11 items-start gap-3 py-2.5">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, hint, error)}
          className="mt-0.5 size-6 shrink-0 cursor-pointer rounded-md border-border-strong accent-brand-strong"
          {...props}
        />
        <label htmlFor={id} className="cursor-pointer text-body text-ink">
          {label}
        </label>
      </div>
      <div className="pl-9">
        <FieldMessages id={id} hint={hint} error={error} />
      </div>
    </div>
  );
}

type Choice = { value: string; label: ReactNode; description?: ReactNode; icon?: ReactNode };

/** Radio group shown as selectable cards (pickup slots, payment methods, service levels). */
export function ChoiceCards({
  id,
  name,
  legend,
  choices,
  value,
  onChange,
  error,
  columns = 2,
  className,
}: {
  id: string;
  name: string;
  legend: ReactNode;
  choices: Choice[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  columns?: 1 | 2 | 3;
  className?: string;
}) {
  return (
    <fieldset
      id={id}
      tabIndex={-1}
      aria-describedby={error ? `${id}-error` : undefined}
      className={cn("min-w-0 outline-none", className)}
    >
      <legend className={labelClass}>{legend}</legend>
      <div
        className={cn(
          "mt-1.5 grid gap-2",
          columns === 2 && "sm:grid-cols-2",
          columns === 3 && "sm:grid-cols-2 lg:grid-cols-3",
        )}
      >
        {choices.map((choice) => (
          <label key={choice.value} className="group relative block min-w-0">
            <input
              type="radio"
              name={name}
              value={choice.value}
              checked={value === choice.value}
              onChange={() => onChange(choice.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex min-h-14 cursor-pointer items-center gap-3 rounded-card-sm border border-border-strong bg-surface px-4 py-3 transition-colors duration-(--motion-fast)",
                "peer-checked:border-brand-strong peer-checked:bg-tint peer-checked:shadow-[inset_0_0_0_1px_var(--color-brand-strong)] hover:border-ink",
                "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
                error && "border-error",
              )}
            >
              {/* Radio marker: the choice reads as "selected" by shape, not only by the orange border (WCAG 1.4.1). */}
              <span
                aria-hidden="true"
                className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-border-strong bg-surface transition-colors duration-(--motion-fast) group-has-checked:border-brand-strong"
              >
                <span className="size-2.5 scale-0 rounded-full bg-brand-strong transition-transform duration-(--motion-fast) group-has-checked:scale-100" />
              </span>
              {choice.icon}
              <span className="min-w-0">
                <span className="block font-semibold text-ink">{choice.label}</span>
                {choice.description ? <span className="block text-sm text-muted">{choice.description}</span> : null}
              </span>
            </span>
          </label>
        ))}
      </div>
      {error ? <FieldMessages id={id} error={error} /> : null}
    </fieldset>
  );
}

/**
 * Error summary at the top of a form (WCAG 3.3.1). Receives focus when it appears,
 * lists every error as a link that moves focus to the field.
 */
export function ErrorSummary({
  title,
  errors,
  focusKey,
}: {
  title: string;
  /** [fieldId, message] pairs, in form order. */
  errors: [string, string][];
  /** Change this value (e.g. submit count) to move focus to the summary again. */
  focusKey: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (errors.length) ref.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- focus only on submit
  }, [focusKey]);

  if (!errors.length) return null;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      className="rounded-card-sm border border-error/30 bg-error-soft p-4 outline-none focus-visible:outline-3 focus-visible:outline-error"
    >
      <p className="flex items-center gap-2 font-semibold text-ink">
        <AlertCircle aria-hidden="true" className="size-5 text-error" />
        {title}
      </p>
      <ul className="mt-2 list-disc space-y-1 pl-10 text-text">
        {errors.map(([fieldId, message]) => (
          <li key={fieldId}>
            <a
              href={`#${fieldId}`}
              onClick={(event) => {
                event.preventDefault();
                const el = document.getElementById(fieldId);
                el?.focus();
                el?.scrollIntoView({ block: "center" });
              }}
              className="text-error underline underline-offset-4"
            >
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
