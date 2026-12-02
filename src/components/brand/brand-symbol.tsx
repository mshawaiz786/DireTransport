import { cn } from "@/lib/utils/cn";

/**
 * The Dire Transport symbol, drawn from the brand book's construction (Brand Book v1.0 p.6):
 * a 14-unit stem, a 6-unit gap, then two 22-unit planes at 51° that form an arrow.
 * Colourways (p.8): "full" on light, "reversed" on dark (lower plane lightens to #FF8A5C),
 * "mono" uses currentColor. Always decorative here: the wordmark or a label carries the name.
 */
export function BrandSymbol({ tone = "full", className }: { tone?: "full" | "reversed" | "mono"; className?: string }) {
  const stem = tone === "full" ? "var(--color-logo-stem)" : tone === "reversed" ? "#ffffff" : "currentColor";
  const upper = tone === "mono" ? "currentColor" : "var(--color-brand)";
  const lower = tone === "mono" ? "currentColor" : tone === "reversed" ? "#ff8a5c" : "var(--color-logo-lower)";
  return (
    <svg viewBox="0 0 68 64" aria-hidden="true" focusable="false" className={cn("h-6 w-auto shrink-0", className)}>
      <rect width="14" height="64" fill={stem} />
      <path d="M20 0h22l26 32H46z" fill={upper} />
      <path d="M46 32h22L42 64H20z" fill={lower} />
    </svg>
  );
}
