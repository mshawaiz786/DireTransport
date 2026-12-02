import { LogIn, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/brand/logo";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { DisclosureMenu, menuItemClassName } from "@/components/ui/disclosure-menu";
import { mainNav, services } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";
import { telHref } from "@/lib/utils/placeholder";
import { LanguageLinks } from "./language-links";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";

/** Item inside the segmented nav pill (Lumi / Logistiqo reference): the current page is a raised white chip. */
const desktopNavItem =
  "inline-flex min-h-10 items-center rounded-pill px-3 text-sm font-medium whitespace-nowrap text-muted transition-[color,background-color,box-shadow] duration-(--motion-fast) hover:text-ink aria-[current=page]:bg-surface aria-[current=page]:text-ink aria-[current=page]:shadow-soft 2xl:px-4";

/** Phone number pill. Plain text (no tel: link) while the number is still a placeholder. */
function PhoneContact({
  label,
  className,
  iconOnly = false,
}: {
  label: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const { phone } = siteConfig.company;
  const href = telHref(phone);
  const content = (
    <>
      <Phone aria-hidden="true" className="size-4 shrink-0" />
      <span className="sr-only">{label}: </span>
      <span className={iconOnly ? "sr-only" : "truncate"}>{phone}</span>
    </>
  );
  const classes = cn(
    "inline-flex min-h-11 max-w-full items-center gap-2 rounded-pill bg-surface-muted text-sm font-semibold text-ink",
    iconOnly ? "size-11 justify-center" : "px-4",
    className,
  );
  return href ? (
    <a href={href} className={cn(classes, "transition-colors duration-(--motion-instant) hover:bg-border")}>
      {content}
    </a>
  ) : (
    <span className={classes}>{content}</span>
  );
}

/**
 * Global header (DESIGN_GUIDELINES §10.4). Server component; only the dropdowns,
 * language links and the mobile menu dialog are client islands.
 */
export async function SiteHeader() {
  const [t, tServices, tCommon] = await Promise.all([
    getTranslations("Navigation"),
    getTranslations("Services.items"),
    getTranslations("Common"),
  ]);

  const [homeItem, ...otherItems] = mainNav;

  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      className="sticky top-0 z-(--z-sticky) header-elevate border-b border-border bg-surface/90 backdrop-blur-md supports-[backdrop-filter]:bg-surface/75"
    >
      <Container size="wide">
        <div className="flex h-(--header-height) items-center gap-3 xl:gap-6">
          <Logo className="xl:flex-1" />

          {/* Desktop navigation: segmented pill, centred between logo and actions. */}
          <nav aria-label={tCommon("mainNavigation")} className="hidden xl:block">
            <ul className="flex items-center gap-0.5 rounded-pill border border-border bg-surface-muted p-1">
              <li>
                <NavLink href={homeItem.href} className={desktopNavItem}>
                  {t(homeItem.key)}
                </NavLink>
              </li>
              <li>
                <DisclosureMenu label={t("services")} triggerClassName={cn(desktopNavItem, "pr-2")}>
                  <ul>
                    {services.map((service) => (
                      <li key={service.key}>
                        <Link
                          href={{ pathname: "/services/[slug]", params: { slug: service.slug } }}
                          className={menuItemClassName}
                        >
                          {tServices(`${service.key}.title`)}
                        </Link>
                      </li>
                    ))}
                    <li className="mt-1 border-t border-border pt-1">
                      <Link href="/services" className={cn(menuItemClassName, "font-semibold text-brand-strong")}>
                        {t("allServices")}
                      </Link>
                    </li>
                  </ul>
                </DisclosureMenu>
              </li>
              {otherItems.map((item) => (
                <li key={item.key}>
                  <NavLink href={item.href} className={desktopNavItem}>
                    {t(item.key)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Actions */}
          <div className="ml-auto flex min-w-0 items-center justify-end gap-2 xl:flex-1">
            <PhoneContact label={t("callUs")} iconOnly className="hidden min-[106rem]:inline-flex" />
            <div className="hidden items-center gap-2 xl:flex">
              <LanguageSwitcher />
              <ThemeSwitcher />
            </div>
            <Link href="/login" className={buttonVariants({ variant: "dark", className: "px-4 xs:pr-1.5 xs:pl-5" })}>
              <LogIn aria-hidden="true" className="xs:hidden" />
              <span className="sr-only xs:not-sr-only">{t("login")}</span>
              <ButtonArrow className="hidden xs:inline-flex" />
            </Link>

            {/* Mobile menu */}
            <MobileMenu
              openLabel={t("openMenu")}
              closeLabel={t("closeMenu")}
              navLabel={t("mobileNavigation")}
              className="xl:hidden"
            >
              <nav aria-label={t("mobileNavigation")}>
                <ul className="flex flex-col">
                  <li>
                    <NavLink href={homeItem.href} className={mobileNavItem}>
                      {t(homeItem.key)}
                    </NavLink>
                  </li>
                  <li>
                    <details className="group border-b border-border">
                      <summary
                        className={cn(
                          mobileNavItem,
                          "cursor-pointer list-none border-b-0 [&::-webkit-details-marker]:hidden",
                        )}
                      >
                        <span className="flex-1">{t("services")}</span>
                        <span
                          aria-hidden="true"
                          className="text-h3 text-muted transition-transform duration-(--motion-fast) group-open:rotate-45"
                        >
                          +
                        </span>
                      </summary>
                      <ul className="pb-4">
                        {services.map((service) => (
                          <li key={service.key}>
                            <Link
                              href={{ pathname: "/services/[slug]", params: { slug: service.slug } }}
                              className="flex min-h-11 items-center text-body-lg text-text"
                            >
                              {tServices(`${service.key}.title`)}
                            </Link>
                          </li>
                        ))}
                        <li>
                          <Link
                            href="/services"
                            className="flex min-h-11 items-center text-body-lg font-semibold text-brand-strong"
                          >
                            {t("allServices")}
                          </Link>
                        </li>
                      </ul>
                    </details>
                  </li>
                  {otherItems.map((item) => (
                    <li key={item.key}>
                      <NavLink href={item.href} className={mobileNavItem}>
                        {t(item.key)}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="mt-auto flex flex-col gap-6 pt-10">
                <PhoneContact label={t("callUs")} className="self-start" />
                <div>
                  <p className="text-sm font-semibold text-muted">{t("changeLanguage")}</p>
                  <LanguageLinks
                    className="mt-2 flex flex-wrap gap-2"
                    itemClassName="inline-flex min-h-11 items-center rounded-pill border border-border px-4 text-sm font-semibold text-ink aria-[current=true]:border-ink aria-[current=true]:bg-ink aria-[current=true]:text-surface"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted">{t("theme")}</p>
                  <ThemeSwitcher variant="segmented" className="mt-2" />
                </div>
                <Link href="/login" className={buttonVariants({ size: "lg", fullWidth: true })}>
                  <LogIn aria-hidden="true" />
                  {t("login")}
                </Link>
              </div>
            </MobileMenu>
          </div>
        </div>
      </Container>
    </header>
  );
}

const mobileNavItem =
  "flex min-h-14 w-full items-center border-b border-border text-h3 text-ink aria-[current=page]:text-brand-strong";
