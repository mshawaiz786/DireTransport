import { cn } from "@/lib/utils/cn";

/**
 * "The fold" (Brand Book v1.0 p.16): the logo's planes repeated as a row of arrows that point to
 * the next step, alternating full colour and a quiet tone. Decorative, used sparingly, never behind text.
 */
export function FoldMark({ count = 5, className }: { count?: number; className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${count * 52 - 4} 64`}
      aria-hidden="true"
      focusable="false"
      className={cn("h-8 w-auto shrink-0", className)}
    >
      {Array.from({ length: count }, (_, i) => {
        const strong = i % 2 === 0;
        return (
          <g key={i} transform={`translate(${i * 52 - 20} 0)`}>
            <path d="M20 0h22l26 32H46z" fill={strong ? "var(--color-brand)" : "var(--color-fold-quiet)"} />
            <path d="M46 32h22L42 64H20z" fill={strong ? "var(--color-brand-deep)" : "var(--color-fold-quiet-deep)"} />
          </g>
        );
      })}
    </svg>
  );
}
