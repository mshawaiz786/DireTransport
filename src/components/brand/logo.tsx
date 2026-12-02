import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { BrandSymbol } from "./brand-symbol";

/**
 * Primary logo (Brand Book v1.0 p.7): symbol + "Dire Transport" wordmark in Inter Extra-bold 800.
 * Built from the brand book's construction until the master SVG files arrive (Open Question 11);
 * swap the inner markup for the master file then, and keep the link and label.
 */
export async function Logo({
  tone = "light",
  compact = false,
  className,
}: {
  tone?: "light" | "dark";
  /** Tight headers (booking, auth): symbol only below 360px, as the brand book allows for small spaces. */
  compact?: boolean;
  className?: string;
}) {
  const t = await getTranslations("Brand");
  return (
    <Link
      href="/"
      aria-label={t("homeLabel")}
      className={cn(
        "inline-flex min-h-11 shrink-0 items-center gap-2 text-lg font-extrabold tracking-tight whitespace-nowrap sm:gap-2.5 sm:text-xl",
        tone === "light" ? "text-ink" : "text-on-dark",
        className,
      )}
    >
      <BrandSymbol tone={tone === "light" ? "full" : "reversed"} className="h-5 sm:h-7" />
      {/* Real text so the visible name matches the start of the accessible name (WCAG 2.5.3). */}
      <span className={cn(compact && "max-[359px]:sr-only")}>Dire Transport</span>
    </Link>
  );
}
