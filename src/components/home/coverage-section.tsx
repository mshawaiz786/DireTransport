import { getTranslations } from "next-intl/server";
import { EuropeMap } from "@/components/map/europe-map";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { InView } from "@/components/ui/in-view";
import { SectionHeading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { SectionIntro } from "@/components/ui/section-intro";
import { getQuoteOptions } from "@/lib/api/quote";

/** Illustrative routes from Germany (the business is based there). Decorative only. */
const ILLUSTRATION_ROUTES = ["FR", "ES", "IT", "NL", "PL", "AT", "DK", "SE", "CZ", "PT", "GR", "FI", "IE", "RO", "HU"];

/**
 * Tint panel + Europe map (DESIGN_GUIDELINES §10.10, §10.11).
 * The map is aria-hidden; the served countries are given as text next to it.
 */
export async function CoverageSection() {
  const [t, options] = await Promise.all([getTranslations("Home.coverage"), getQuoteOptions()]);

  return (
    <Section spacing="sm" aria-labelledby="home-coverage-title">
      <Container>
        <div className="relative isolate overflow-hidden rounded-panel border border-border bg-linear-to-b from-tint to-surface px-5 pt-12 pb-8 sm:px-10 lg:px-16 lg:pt-16">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 pattern-dots [mask-image:linear-gradient(to_bottom,black,transparent_70%)] opacity-70"
          />
          <SectionIntro
            align="center"
            eyebrow={t("eyebrow")}
            heading={<SectionHeading title={<span id="home-coverage-title">{t("title")}</span>} />}
            description={t("description")}
            className="reveal"
          />

          <div className="mt-8 grid items-center gap-8 lg:grid-cols-12">
            <InView className="mx-auto w-full max-w-3xl reveal-scale [mask-image:radial-gradient(ellipse_54%_56%_at_50%_52%,black_65%,transparent_100%)] lg:col-span-8">
              <EuropeMap highlighted={options.countries} routes={ILLUSTRATION_ROUTES} />
            </InView>
            <div className="rounded-card border border-border bg-surface p-6 shadow-card lg:col-span-4">
              <h3 className="text-h3">{t("countriesHeading")}</h3>
              {/* Replace with the real list from the API once Open Question 3 is answered. */}
              <p className="mt-3 text-muted">{t("countriesPlaceholder")}</p>
              <ArrowLink href="/destinations" className="mt-6">
                {t("viewAll")}
              </ArrowLink>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
