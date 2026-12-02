import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type AccordionItem = { id: string; question: ReactNode; answer: ReactNode };

/**
 * FAQ accordion on native <details>/<summary>: keyboard and screen-reader
 * support built in, works without JavaScript, and find-in-page opens matching items.
 * Items sharing `name` behave as an exclusive group (one open at a time).
 */
export function Accordion({
  items,
  name,
  className,
  numbered = false,
}: {
  items: AccordionItem[];
  name?: string;
  className?: string;
  /** Show "01", "02"… before each question (Logistiqo reference). Decorative. */
  numbered?: boolean;
}) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {items.map((item, i) => (
        <details
          key={item.id}
          name={name}
          className="group rounded-card border border-border bg-surface px-4 shadow-soft transition-colors duration-(--motion-base) open:bg-canvas sm:px-6"
        >
          <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
            {numbered ? (
              <span aria-hidden="true" className="w-7 shrink-0 text-sm font-semibold text-muted tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </span>
            ) : null}
            {/* No heading element here: <summary> acts as a button and would flatten it. */}
            <span className="flex-1 text-body-lg font-semibold text-ink">{item.question}</span>
            <span
              aria-hidden="true"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-pill bg-surface-muted text-ink transition-transform duration-(--motion-base) ease-out-soft group-open:rotate-45 group-open:bg-brand-strong group-open:text-on-brand"
            >
              <Plus className="size-5" />
            </span>
          </summary>
          <div className={cn("max-w-prose pr-12 pb-6 text-text", numbered && "sm:pl-11")}>{item.answer}</div>
        </details>
      ))}
    </div>
  );
}
