import { getTranslations } from "next-intl/server";
import { AuthAside } from "@/components/auth/auth-aside";
import { Logo } from "@/components/brand/logo";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { MAIN_CONTENT_ID } from "@/components/ui/skip-link";
import { legalNav } from "@/config/navigation";
import { Link } from "@/i18n/navigation";

/**
 * Split auth layout (PAGES.md §3, DESIGN_GUIDELINES §12 "Auth"):
 * brand panel on the left (≥1024px, sticky), form column on the right.
 * Below 1024px the panel is hidden and the form fills the screen.
 */
export default async function AuthLayout({ children }: LayoutProps<"/[locale]">) {
  const tFooter = await getTranslations("Footer");
  return (
    <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="hidden p-3 lg:sticky lg:top-0 lg:block lg:h-dvh">
        <AuthAside />
      </div>

      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="flex h-(--header-height) items-center gap-2 px-(--gutter-app)">
          <Logo compact className="lg:hidden" />
          <div className="ml-auto flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeSwitcher />
          </div>
        </header>

        <main
          id={MAIN_CONTENT_ID}
          tabIndex={-1}
          className="flex flex-1 items-start px-(--gutter) outline-none sm:items-center"
        >
          <div className="mx-auto w-full max-w-md py-8 sm:py-12">{children}</div>
        </main>

        <footer className="px-(--gutter-app) pb-4">
          <nav aria-label={tFooter("legalNavigation")}>
            <ul className="flex flex-wrap justify-center gap-x-6 text-sm">
              {legalNav.map((link) => (
                <li key={link.key}>
                  <Link href={link.href} className="inline-flex min-h-11 items-center text-muted hover:text-ink">
                    {tFooter(link.key as never)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </footer>
      </div>
    </div>
  );
}
