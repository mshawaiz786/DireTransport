import { cn } from "@/lib/utils/cn";

export const MAIN_CONTENT_ID = "main-content";

/** First focusable element on every page (WCAG 2.4.1). Visible only on keyboard focus. */
export function SkipLink({ label, className }: { label: string; className?: string }) {
  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className={cn(
        "sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-(--z-skip-link)",
        "focus:rounded-pill focus:bg-ink focus:px-5 focus:py-3 focus:font-semibold focus:text-surface",
        className,
      )}
    >
      {label}
    </a>
  );
}
