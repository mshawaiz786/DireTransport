/**
 * Shared form styles (DESIGN_GUIDELINES §11). Phase 3 builds the full form
 * system on top of these; use them for every input so fields look identical.
 */
export const labelClass = "block text-sm font-semibold text-ink";

export const inputClass =
  "block min-h-12 w-full min-w-0 rounded-card-sm border border-border-strong bg-surface px-4 text-body text-ink placeholder:text-muted " +
  "transition-colors duration-(--motion-fast) hover:border-ink " +
  "aria-invalid:border-error aria-invalid:bg-error-soft/40 disabled:cursor-not-allowed disabled:opacity-60";

/** Native <select> with a custom chevron (keeps native mobile pickers and accessibility). */
export const selectClass = inputClass + " select-chevron";

export const helpTextClass = "mt-1.5 text-sm text-muted";

export const errorTextClass = "mt-1.5 flex items-start gap-1.5 text-sm font-medium text-error";
