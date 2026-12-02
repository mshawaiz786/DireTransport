import { ArrowDown, BadgeCheck, CreditCard, MapPinned, Radar, ReceiptText, UserX } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { AppStoreBadges } from "@/components/app/app-store-badges";
import { BookingWidget } from "@/components/booking/booking-widget";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/heading";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { getPathname, Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getQuoteOptions } from "@/lib/api/quote";
import { BOOKING_WIDGET_ID } from "@/components/booking/booking-anchor";
import { TrackingPreview } from "./tracking-preview";

/** Localized, alphabetically sorted country options for selects. */
export function localizeCountries(codes: string[], locale: string) {
  const names = new Intl.DisplayNames([locale], { type: "region" });
  return codes
    .map((code) => ({ code, name: names.of(code) ?? code }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
}

/**
 * Home hero (DESIGN_GUIDELINES §10.5, PAGES.md §1.1), 2026-11-28 redesign.
 * Two columns from lg: headline, intro, actions and trust points on the left; the booking card
 * in a glowing frame on the right (it is the product, so it stays above the fold).
 * Below: a wide rounded image banner with an example tracking card.
 * Phones: badge → headline → intro → actions → booking card → banner.
 */
export async function HomeHero() {
  const [t, locale, options] = await Promise.all([getTranslations("Home.hero"), getLocale(), getQuoteOptions()]);

  const trust = [
    { icon: UserX, label: t("trust.noAccount") },
    { icon: BadgeCheck, label: t("trust.vat") },
    { icon: CreditCard, label: t("trust.payment") },
  ];

  return (
    <section className="relative isolate overflow-x-clip pt-8 sm:pt-12 lg:pt-16">
      {/* Backdrop: the brand's dot matrix fading out (Brand Book p.17). No orange wash (client, 2026-11-29). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[44rem] pattern-dots [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent_75%)]" />
      </div>

      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-10 xl:gap-16">
          <div className="min-w-0 reveal lg:col-span-6 xl:col-span-7">
            <Eyebrow>{t("badge")}</Eyebrow>
            <h1 className="mt-5 text-display sm:mt-6">{t.rich("title", { highlight })}</h1>
            <p className="mt-5 max-w-xl text-body-lg text-muted sm:mt-6">{t("description")}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/pricing" className={buttonVariants({ variant: "dark", className: "pr-1.5 pl-6" })}>
                {t("secondaryCta")}
                <ButtonArrow />
              </Link>
              <Link href="/tracking" className={buttonVariants({ variant: "secondary", className: "border-border" })}>
                <Radar aria-hidden="true" />
                {t("trackCta")}
              </Link>
            </div>

            <a
              href="#how-it-works"
              className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink underline-offset-4 hover:underline"
            >
              <ArrowDown aria-hidden="true" className="size-4 text-brand" />
              {t("howLink")}
            </a>

            <ul className="mt-6 grid max-w-xl gap-3 sm:grid-cols-3 sm:gap-4">
              {trust.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2.5 text-sm font-medium text-ink">
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-pill border border-border bg-surface shadow-soft">
                    <Icon aria-hidden="true" className="size-4 text-brand" strokeWidth={2} />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div
            className="relative min-w-0 reveal lg:col-span-6 xl:col-span-5"
            style={{ "--reveal-index": 1 } as React.CSSProperties}
          >
            {/* Orange halo + glass frame around the card. */}
            <div aria-hidden="true" className="absolute inset-x-10 top-24 bottom-10 -z-10 opacity-25 glow-brand" />
            <div
              id={BOOKING_WIDGET_ID}
              className="relative scroll-mt-[calc(var(--header-height)+1rem)] rounded-[calc(var(--radius-card)+0.5rem)] border border-border bg-surface/60 p-1.5 shadow-glow backdrop-blur-md sm:p-2"
            >
              <BookingWidget
                className="border-border shadow-none"
                countries={localizeCountries(options.countries, locale)}
                weightCategories={options.weightCategories}
                serviceLevels={options.serviceLevels}
                isDemo={options.isDemo}
                bookAction={getPathname({ href: "/book", locale: locale as AppLocale })}
                trackAction={getPathname({ href: "/tracking", locale: locale as AppLocale })}
              />
              {/* Feature tags pinned half outside the card's corners, so they never cover a field
                  (client, 2026-11-29). Dark pills in the brand palette; decorative, the trust list says the same. */}
              <p
                aria-hidden="true"
                className="absolute -top-4 left-6 hidden items-center gap-2 rounded-pill bg-ink px-3.5 py-1.5 text-sm font-semibold text-white shadow-card ring-4 ring-surface lg:inline-flex dark:bg-dark-raised dark:ring-dark"
              >
                <ReceiptText className="size-4 text-brand" />
                {t("chipPrice")}
              </p>
              <p
                aria-hidden="true"
                className="absolute right-6 -bottom-4 hidden items-center gap-2 rounded-pill bg-ink px-3.5 py-1.5 text-sm font-semibold text-white shadow-card ring-4 ring-surface lg:inline-flex dark:bg-dark-raised dark:ring-dark"
              >
                <MapPinned className="size-4 text-brand" />
                {t("chipTracking")}
              </p>
            </div>

            <AppStoreBadges className="mt-8" />
          </div>
        </div>
      </Container>

      {/* Wide rounded image banner (Logistiqo reference) with an example tracking card. */}
      <Container className="mt-14 sm:mt-16 lg:mt-24">
        <div className="relative isolate overflow-hidden rounded-panel bg-dark">
          <PlaceholderImage
            id="IMG-001"
            priority
            sizes="100vw"
            ratio="4 / 5"
            position="70% center"
            alt={t("imageAlt")}
            className="parallax rounded-none sm:aspect-16/9! lg:aspect-21/9!"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-black/80 via-black/35 to-transparent lg:bg-linear-to-r lg:from-black/75 lg:via-black/25"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-8 p-5 sm:p-8 lg:p-12">
            <div className="max-w-md">
              <p className="text-h2 text-white">{t("bannerTitle")}</p>
              <p className="mt-3 text-body-lg text-white/85">{t("bannerText")}</p>
            </div>
            <TrackingPreview className="hidden w-80 shrink-0 md:block" />
          </div>
        </div>
      </Container>
    </section>
  );
}
