import { Check, Radar } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { BookingWidget } from "@/components/booking/booking-widget";
import { CtaBand } from "@/components/home/cta-band";
import { localizeCountries } from "@/components/home/hero";
import { Breadcrumb, PageHero } from "@/components/marketing/page-hero";
import { serviceImages } from "@/components/marketing/service-card";
import { PageTransition } from "@/components/motion/page-transition";
import { ArrowLink } from "@/components/ui/arrow-link";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { services } from "@/config/navigation";
import { getPathname, Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getQuoteOptions } from "@/lib/api/quote";
import { JsonLd } from "@/lib/seo/json-ld";
import { absoluteUrl, buildPageMetadata } from "@/lib/seo/metadata";
import { currentLocale } from "@/lib/seo/page-meta";
import { ProcessSection } from "@/components/home/process-section";
import { BOOKING_WIDGET_ID } from "@/components/booking/booking-anchor";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

const find = (slug: string) => services.find((s) => s.slug === slug);

export async function generateMetadata({ params }: PageProps<"/[locale]/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = find(slug);
  if (!service) return {};
  const [locale, tItems, tDesc] = await Promise.all([
    currentLocale(),
    getTranslations("Services.items"),
    getTranslations("ServiceDescriptions"),
  ]);
  return buildPageMetadata({
    locale,
    href: { pathname: "/services/[slug]", params: { slug } },
    title: tItems(`${service.key}.title`),
    description: tDesc(service.key),
  });
}

/** Service detail (PAGES.md §1.3). Limits, times and prices are client facts → placeholders. */
export default async function ServicePage({ params }: PageProps<"/[locale]/services/[slug]">) {
  const { slug } = await params;
  const service = find(slug);
  if (!service) notFound();
  const [t, tCta, tItems, tDesc, tNav, locale, options] = await Promise.all([
    getTranslations("ServicesPage"),
    getTranslations("Home.cta"),
    getTranslations("Services.items"),
    getTranslations("ServiceDescriptions"),
    getTranslations("Navigation"),
    getLocale(),
    getQuoteOptions(),
  ]);
  const title = tItems(`${service.key}.title`);
  const included = ["pickup", "tracking", "price", "support"] as const;

  return (
    <PageTransition>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: title,
          description: tDesc(service.key),
          provider: { "@type": "Organization", name: "Dire Transport" },
          areaServed: "Europe",
          url: absoluteUrl({ pathname: "/services/[slug]", params: { slug } }, locale as AppLocale),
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
                label: tNav("services"),
                href: (
                  <Link href="/services" className="hover:text-ink">
                    {tNav("services")}
                  </Link>
                ),
              },
              { label: title },
            ]}
          />
        }
        eyebrow={t("eyebrow")}
        title={title}
        intro={tDesc(service.key)}
        imageId={serviceImages[service.key]}
        imageAlt={title}
        actions={
          <>
            <a href={`#${BOOKING_WIDGET_ID}`} className={buttonVariants({ className: "pr-1.5 pl-6" })}>
              {tCta("button")}
              <ButtonArrow />
            </a>
            <Link href="/tracking" className={buttonVariants({ variant: "secondary", className: "border-border" })}>
              <Radar aria-hidden="true" />
              {tCta("track")}
            </Link>
          </>
        }
      />
      <Section tone="tint" spacing="md">
        <Container className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-6">
            <h2 className="text-h2">{t("included")}</h2>
            <ul className="mt-6 space-y-4">
              {included.map((key) => (
                <li key={key} className="flex gap-3">
                  <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />
                  <span className="text-text">{t(`includedItems.${key}`)}</span>
                </li>
              ))}
            </ul>
            <h2 className="mt-10 text-h3">{t("limitsTitle")}</h2>
            <p className="mt-2 text-muted">{t("limits")}</p>
            <ArrowLink href="/packing-guide" className="mt-6">
              {t("packingLink")}
            </ArrowLink>
          </div>
          <div id={BOOKING_WIDGET_ID} className="scroll-mt-[calc(var(--header-height)+1rem)] lg:col-span-6">
            <BookingWidget
              countries={localizeCountries(options.countries, locale)}
              weightCategories={options.weightCategories}
              serviceLevels={options.serviceLevels}
              isDemo={options.isDemo}
              bookAction={getPathname({ href: "/book", locale: locale as AppLocale })}
              trackAction={getPathname({ href: "/tracking", locale: locale as AppLocale })}
            />
          </div>
        </Container>
      </Section>
      <ProcessSection />
      <CtaBand />
    </PageTransition>
  );
}
