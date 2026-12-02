import { LifeBuoy, Lock } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";
import { BookingProvider } from "@/components/booking/flow/booking-context";
import { StepProgress } from "@/components/booking/flow/shared";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { Container } from "@/components/ui/container";
import { MAIN_CONTENT_ID } from "@/components/ui/skip-link";
import { legalNav } from "@/config/navigation";
import { Link } from "@/i18n/navigation";

/**
 * Focused checkout layout (PAGES.md §2): minimal header (logo, help, language),
 * progress, minimal footer with legal links only. No main navigation, fewer exits.
 */
export default async function BookingLayout({ children }: LayoutProps<"/[locale]">) {
  const [t, tFooter] = await Promise.all([getTranslations("BookingFlow"), getTranslations("Footer")]);
  return (
    <BookingProvider>
      <header
        style={{ viewTransitionName: "site-header" }}
        className="sticky top-0 z-(--z-sticky) border-b border-border bg-surface/95 backdrop-blur-md"
      >
        <Container size="wide" className="flex h-(--header-height) items-center gap-3">
          <Logo compact />
          <span className="hidden items-center gap-1.5 text-sm font-semibold text-success sm:inline-flex">
            <Lock aria-hidden="true" className="size-4" />
            {t("header.secure")}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/contact"
              className="inline-flex min-h-11 items-center gap-2 rounded-pill px-3 text-sm font-semibold text-ink hover:bg-surface-muted"
            >
              <LifeBuoy aria-hidden="true" className="size-5" />
              <span className="sr-only xs:not-sr-only">{t("header.help")}</span>
            </Link>
            <LanguageSwitcher />
            <ThemeSwitcher className="hidden sm:inline-flex" />
          </div>
        </Container>
      </header>
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex-1 outline-none">
        {/* Full-height content area: the footer never shifts while a step loads (CLS). */}
        <Container className="min-h-[calc(100dvh-var(--header-height))] py-8 lg:py-12">
          <div className="mb-8 max-w-xl lg:mb-12">
            <StepProgress />
          </div>
          {children}
        </Container>
      </main>
      <footer className="border-t border-border py-6 pb-32 lg:pb-6">
        <Container className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label={tFooter("legalNavigation")}>
            <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
              {legalNav.map((link) => (
                <li key={link.key}>
                  <Link href={link.href} className="inline-flex min-h-11 items-center text-muted hover:text-ink">
                    {tFooter(link.key as never)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeSwitcher variant="segmented" className="self-start sm:hidden" />
        </Container>
      </footer>
    </BookingProvider>
  );
}
