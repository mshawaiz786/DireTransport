import { Globe } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { DisclosureMenu, menuItemClassName } from "@/components/ui/disclosure-menu";
import { localeNames, type AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils/cn";
import { LanguageLinks } from "./language-links";

/** Compact language dropdown for the header and footer. */
export async function LanguageSwitcher({
  tone = "light",
  side = "bottom",
  align = "end",
}: {
  tone?: "light" | "dark";
  side?: "bottom" | "top";
  align?: "start" | "end";
}) {
  const [t, locale] = await Promise.all([getTranslations("Navigation"), getLocale()]);

  return (
    <DisclosureMenu
      side={side}
      align={align}
      ariaLabel={`${t("changeLanguage")}: ${localeNames[locale as AppLocale]}`}
      label={
        <>
          <Globe aria-hidden="true" className="size-4" />
          <span>{localeNames[locale as AppLocale]}</span>
        </>
      }
      triggerClassName={cn(
        "rounded-pill px-4 text-sm font-semibold transition-colors duration-(--motion-instant)",
        tone === "light"
          ? "bg-surface-muted text-ink hover:bg-border"
          : "border border-dark-border bg-dark-raised text-on-dark hover:bg-dark-border",
      )}
      panelClassName="min-w-48"
    >
      <LanguageLinks itemClassName={menuItemClassName} />
    </DisclosureMenu>
  );
}
