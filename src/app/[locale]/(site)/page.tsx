import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { AboutSection } from "@/components/home/about-section";
import { AppSection } from "@/components/home/app-section";
import { CoverageSection } from "@/components/home/coverage-section";
import { CtaBand } from "@/components/home/cta-band";
import { FaqPreview } from "@/components/home/faq-preview";
import { HomeHero } from "@/components/home/hero";
import { PortalSection } from "@/components/home/portal-section";
import { ProcessSection } from "@/components/home/process-section";
import { ServicesSection } from "@/components/home/services-section";
import { Testimonials } from "@/components/home/testimonials";
import { WhyUs } from "@/components/home/why-us";
import { PageTransition } from "@/components/motion/page-transition";
import { siteConfig } from "@/config/site";
import { JsonLd } from "@/lib/seo/json-ld";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const requested = await rootLocale();
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const t = await getTranslations("Home.meta");
  return buildPageMetadata({ locale, href: "/", title: t("title"), description: t("description") });
}

/** Home page (docs/PAGES.md §1.1). Section order follows the page spec. */
export default function HomePage() {
  return (
    <PageTransition>
      {/* Organization + WebSite structured data (PROJECT_BRIEF §11.2). Logo/address added when provided. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", name: siteConfig.name, url: siteConfig.url },
            { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
          ],
        }}
      />
      <HomeHero />
      <ServicesSection />
      <ProcessSection />
      <AboutSection />
      <WhyUs />
      <CoverageSection />
      <PortalSection />
      <AppSection />
      <Testimonials />
      <FaqPreview />
      <CtaBand />
    </PageTransition>
  );
}
