import { Mail, MapPin, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { AppStoreBadges } from "@/components/app/app-store-badges";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { footerNav, legalNav, services, type FooterLink } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { getCurrentYear } from "@/lib/utils/date";
import { mailtoHref, telHref } from "@/lib/utils/placeholder";
import { LanguageSwitcher } from "./language-switcher";

const footerLinkClass =
  "inline-flex min-h-11 items-center text-body text-on-dark-muted transition-colors duration-(--motion-instant) hover:text-on-dark sm:min-h-9";

/** Global dark footer (DESIGN_GUIDELINES §10.13). Fully server-rendered. */
export async function SiteFooter() {
  const [t, tNav, tServices, year] = await Promise.all([
    getTranslations("Footer"),
    getTranslations("Navigation"),
    getTranslations("Services.items"),
    getCurrentYear(),
  ]);
  const { company } = siteConfig;
  const phoneHref = telHref(company.phone);
  const emailHref = mailtoHref(company.email);

  const label = (link: FooterLink) =>
    link.namespace === "Navigation" ? tNav(link.key as never) : t(link.key as never);

  return (
    <footer className="relative isolate overflow-hidden bg-dark text-on-dark dark:border-t dark:border-dark-border">
      {/* Stem rhythm (Brand Book p.18): the logo's stem as a header strip. */}
      <div aria-hidden="true" className="h-1.5 pattern-stem [--color-logo-stem:#ffffff]" />
      <div
        aria-hidden="true"
        className="absolute -top-40 left-1/2 -z-10 size-[36rem] -translate-x-1/2 opacity-20 glow-brand"
      />
      <Container className="py-14 lg:py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand and contact */}
          <div className="min-w-0 sm:col-span-2 lg:col-span-4">
            <Logo tone="dark" />
            <p className="mt-3 max-w-sm text-body text-on-dark-muted">{t("tagline")}</p>
            <h2 className="sr-only">{t("contactHeading")}</h2>
            <ul className="mt-6 space-y-3 text-body text-on-dark-muted">
              <li className="flex gap-3">
                <MapPin aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
                <span className="min-w-0 break-words">{company.address}</span>
              </li>
              <li className="flex gap-3">
                <Phone aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
                {phoneHref ? (
                  <a href={phoneHref} className="hover:text-on-dark">
                    {company.phone}
                  </a>
                ) : (
                  <span>{company.phone}</span>
                )}
              </li>
              <li className="flex gap-3">
                <Mail aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand" />
                {emailHref ? (
                  <a href={emailHref} className="min-w-0 break-all hover:text-on-dark">
                    {company.email}
                  </a>
                ) : (
                  <span>{company.email}</span>
                )}
              </li>
            </ul>
            <AppStoreBadges className="mt-6" />
          </div>

          {/* Link groups */}
          <nav
            aria-label={t("footerNavigation")}
            className="grid min-w-0 grid-cols-1 gap-10 xs:grid-cols-2 sm:col-span-2 md:grid-cols-3 lg:col-span-6 lg:gap-8"
          >
            <div className="min-w-0">
              <h2 className="text-sm font-semibold tracking-wide text-on-dark uppercase">{t("servicesHeading")}</h2>
              <ul className="mt-3">
                {services.map((service) => (
                  <li key={service.key}>
                    <Link
                      href={{ pathname: "/services/[slug]", params: { slug: service.slug } }}
                      className={footerLinkClass}
                    >
                      {tServices(`${service.key}.title`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {footerNav.map((group) => (
              <div key={group.key} className="min-w-0">
                <h2 className="text-sm font-semibold tracking-wide text-on-dark uppercase">{t(group.key)}</h2>
                <ul className="mt-3">
                  {group.links.map((link) => (
                    <li key={link.key}>
                      <Link href={link.href} className={footerLinkClass}>
                        {label(link)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="min-w-0 sm:col-span-2 lg:col-span-2">
            <h2 className="text-sm font-semibold tracking-wide text-on-dark uppercase">{t("languageHeading")}</h2>
            <div className="mt-3">
              <LanguageSwitcher tone="dark" side="top" align="start" />
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-dark-border pt-8 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-sm text-on-dark-muted">{t("copyright", { year, name: company.legalName })}</p>
          <nav aria-label={t("legalNavigation")}>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {legalNav.map((link) => (
                <li key={link.key}>
                  <Link href={link.href} className={footerLinkClass.replace("text-body", "text-sm")}>
                    {label(link)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Container>
      {/* Oversized wordmark (Neoteric reference). Decorative: the logo above carries the name. */}
      <p
        aria-hidden="true"
        data-decorative=""
        className="pointer-events-none -mb-[0.12em] overflow-hidden text-center text-mega whitespace-nowrap text-white/[0.06] select-none"
      >
        Dire Transport
      </p>
    </footer>
  );
}
