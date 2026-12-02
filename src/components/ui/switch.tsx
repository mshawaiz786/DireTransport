"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/** On/off switch (role="switch"). Label and description are part of the accessible name/description. */
export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled,
  className,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <label htmlFor={id} className="font-semibold text-ink">
          {label}
        </label>
        {description ? (
          <p id={`${id}-desc`} className="mt-0.5 text-sm text-muted">
            {description}
          </p>
        ) : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={description ? `${id}-desc` : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative inline-flex h-7 w-12 shrink-0 items-center rounded-pill border-2 transition-colors duration-(--motion-fast) disabled:opacity-50",
          checked ? "border-brand-strong bg-brand-strong" : "border-border-strong bg-surface-muted",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "inline-block size-5 rounded-pill shadow-card transition-transform duration-(--motion-fast) ease-spring",
            checked ? "translate-x-5.5 bg-on-brand" : "translate-x-0.5 bg-surface",
          )}
        />
      </button>
    </div>
  );
}
