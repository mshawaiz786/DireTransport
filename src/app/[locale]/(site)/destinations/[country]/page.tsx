import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { BookingWidget } from "@/components/booking/booking-widget";
import { CtaBand } from "@/components/home/cta-band";
import { localizeCountries } from "@/components/home/hero";
import { Breadcrumb, PageHero } from "@/components/marketing/page-hero";
import { RoutePrices } from "@/components/marketing/route-prices";
import { PageTransition } from "@/components/motion/page-transition";
import { Accordion } from "@/components/ui/accordion";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { getPathname, Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getDestinations, getQuoteOptions } from "@/lib/api/quote";
import { needsCustoms } from "@/lib/booking/postcodes";
import { JsonLd } from "@/lib/seo/json-ld";
import { absoluteUrl, buildPageMetadata } from "@/lib/seo/metadata";
import { currentLocale } from "@/lib/seo/page-meta";
import { Flag } from "@/components/ui/flag";
import { ProcessSection } from "@/components/home/process-section";
import { BOOKING_WIDGET_ID } from "@/components/booking/booking-anchor";

export async function generateStaticParams() {
  return (await getDestinations()).map((code) => ({ country: code.toLowerCase() }));
}

async function resolve(country: string) {
  const code = country.toUpperCase();
  return (await getDestinations()).includes(code) ? code : null;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/destinations/[country]">): Promise<Metadata> {
  const { country } = await params;
  const code = await resolve(country);
  if (!code) return {};
  const [locale, t] = await Promise.all([currentLocale(), getTranslations("Destinations")]);
  const name = new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;
  return buildPageMetadata({
    locale,
    href: { pathname: "/destinations/[country]", params: { country } },
    title: t("countryTitle", { country: name }),
    description: t("countryDescription", { country: name }),
  });
}

/** Country page, e.g. "Send a parcel to Poland" (PAGES.md §1.6). Unique content: live prices, customs, routes. */
export default async function CountryPage({ params }: PageProps<"/[locale]/destinations/[country]">) {
  const { country } = await params;
  const code = await resolve(country);
  if (!code) notFound();
  const [t, tNav, locale, options, destinations] = await Promise.all([
    getTranslations("Destinations"),
    getTranslations("Navigation"),
    getLocale(),
    getQuoteOptions(),
    getDestinations(),
  ]);
  const names = new Intl.DisplayNames([locale], { type: "region" });
  const name = names.of(code) ?? code;
  const customs = needsCustoms("DE", code);
  const faq = [
    { id: "price", question: t("faq.priceQ", { country: name }), answer: <p>{t("faq.priceA")}</p> },
    {
      id: "customs",
      question: t("faq.customsQ", { country: name }),
      answer: <p>{customs ? t("customsNonEu") : t("customsEu")}</p>,
    },
  ];

  return (
    <PageTransition>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: tNav("home"), item: absoluteUrl("/", locale as AppLocale) },
            {
              "@type": "ListItem",
              position: 2,
              name: t("title"),
              item: absoluteUrl("/destinations", locale as AppLocale),
            },
            { "@type": "ListItem", position: 3, name },
          ],
        }}
      />
      <PageHero
        breadcrumb={
          <Breadcrumb
            items={[
              {
                label: tNav("home"),
                href: (
                  <Link href="/" className="hover:text-ink">
                    {tNav("home")}
                  </Link>
                ),
              },
              {
                label: t("title"),
                href: (
                  <Link href="/destinations" className="hover:text-ink">
                    {t("title")}
                  </Link>
                ),
              },
              { label: name },
            ]}
          />
        }
        eyebrow={t("eyebrow")}
        title={
          <>
            <Flag code={code} className="mr-3 align-[-0.06em] text-[0.8em]" />
            {t("countryTitle", { country: name })}
          </>
        }
        intro={t("countryIntro", { country: name })}
      />
      <Section tone="tint">
        <Container className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 space-y-10 lg:col-span-7">
            <RoutePrices from="DE" to={code} caption={t("pricesTo", { from: names.of("DE") ?? "DE", to: name })} />
            <div>
              <h2 className="text-h3">{t("timesTitle")}</h2>
              <p className="mt-2 text-muted">{t("times")}</p>
              <h2 className="mt-8 text-h3">{t("customsTitle")}</h2>
              <p className="mt-2 text-muted">{customs ? t("customsNonEu") : t("customsEu")}</p>
            </div>
          </div>
          <div id={BOOKING_WIDGET_ID} className="scroll-mt-[calc(var(--header-height)+1rem)] lg:col-span-5">
            <BookingWidget
              countries={localizeCountries(options.countries, locale)}
              weightCategories={options.weightCategories}
              serviceLevels={options.serviceLevels}
              isDemo={options.isDemo}
              defaultToCountry={code}
              bookAction={getPathname({ href: "/book", locale: locale as AppLocale })}
              trackAction={getPathname({ href: "/tracking", locale: locale as AppLocale })}
            />
          </div>
        </Container>
      </Section>
      <Section>
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-h2">{t("faqTitle")}</h2>
          </div>
          <Accordion items={faq} className="lg:col-span-7" />
          {code !== "DE" ? (
            <nav aria-label={t("relatedRoutes")} className="lg:col-span-12">
              <h2 className="text-h3">{t("relatedRoutes")}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                <li>
                  <Link
                    href={{ pathname: "/routes/[route]", params: { route: `de-${code.toLowerCase()}` } }}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-pill border border-border px-4 text-sm font-semibold text-ink hover:bg-surface-muted"
                  >
                    <Flag code="DE" />
                    {names.of("DE")} → <Flag code={code} />
                    {name}
                  </Link>
                </li>
                {destinations
                  .filter((c) => c !== code && c !== "DE")
                  .slice(0, 4)
                  .map((other) => (
                    <li key={other}>
                      <Link
                        href={{ pathname: "/destinations/[country]", params: { country: other.toLowerCase() } }}
                        className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border px-4 text-sm font-semibold text-ink hover:bg-surface-muted"
                      >
                        <Flag code={other} />
                        {names.of(other)}
                      </Link>
                    </li>
                  ))}
              </ul>
            </nav>
          ) : null}
        </Container>
      </Section>
      <ProcessSection />
      <CtaBand />
    </PageTransition>
  );
}
