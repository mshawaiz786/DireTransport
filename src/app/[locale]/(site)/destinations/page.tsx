import { getLocale, getTranslations } from "next-intl/server";
import { CtaBand } from "@/components/home/cta-band";
import { localizeCountries } from "@/components/home/hero";
import { EuropeMap } from "@/components/map/europe-map";
import { PageHero } from "@/components/marketing/page-hero";
import { PageTransition } from "@/components/motion/page-transition";
import { Container } from "@/components/ui/container";
import { InView } from "@/components/ui/in-view";
import { Section } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";
import { getDestinations } from "@/lib/api/quote";
import { metaFrom } from "@/lib/seo/page-meta";
import { Flag } from "@/components/ui/flag";

export const generateMetadata = () => metaFrom("Destinations", "/destinations");

/** Destinations index (PAGES.md §1.8): map + every country page. */
export default async function DestinationsPage() {
  const [t, locale, codes] = await Promise.all([getTranslations("Destinations"), getLocale(), getDestinations()]);
  const countries = localizeCountries(codes, locale);
  return (
    <PageTransition>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <Section spacing="sm" className="pb-16">
        <Container className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            <div className="relative isolate overflow-hidden rounded-card bg-tint p-4 sm:p-8">
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 pattern-dots [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
              />
              <InView className="[mask-image:radial-gradient(ellipse_58%_58%_at_50%_50%,black_70%,transparent_100%)]">
                <EuropeMap highlighted={codes} routes={codes.filter((c) => c !== "DE").slice(0, 16)} />
              </InView>
            </div>
            <p className="mt-3 text-sm text-muted">{t("mapNote")}</p>
          </div>
          <nav aria-label={t("listLabel")} className="lg:col-span-5">
            <h2 className="text-h3">{t("listLabel")}</h2>
            <ul className="mt-4 grid grid-cols-1 gap-x-6 xs:grid-cols-2">
              {countries.map((c) => (
                <li key={c.code}>
                  <Link
                    href={{ pathname: "/destinations/[country]", params: { country: c.code.toLowerCase() } }}
                    className="inline-flex min-h-11 items-center gap-2.5 font-medium text-brand-strong underline-offset-4 hover:underline"
                  >
                    <Flag code={c.code} className="text-lg" />
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </Section>
      <CtaBand />
    </PageTransition>
  );
}
