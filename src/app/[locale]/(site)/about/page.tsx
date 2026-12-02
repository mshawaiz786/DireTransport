import { getTranslations } from "next-intl/server";
import { AboutSection } from "@/components/home/about-section";
import { CoverageSection } from "@/components/home/coverage-section";
import { CtaBand } from "@/components/home/cta-band";
import { PageHero } from "@/components/marketing/page-hero";
import { PageTransition } from "@/components/motion/page-transition";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { siteConfig } from "@/config/site";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("AboutPage", "/about");

/** About (PAGES.md §1.15). Story and company facts come from the client only (Open Questions 10, 20). */
export default async function AboutPage() {
  const t = await getTranslations("AboutPage");
  return (
    <PageTransition>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} art="hanging-black" />
      <Section spacing="sm">
        {/* Story left, company facts in a Stone card right, so the section fills the width. */}
        <Container className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="reveal lg:col-span-7">
            <h2 className="text-h2">{t("storyTitle")}</h2>
            <p className="mt-4 max-w-prose text-body-lg text-text">{t("story")}</p>
          </div>
          <div className="relative isolate reveal overflow-hidden rounded-card bg-tint p-6 sm:p-8 lg:col-span-5">
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 pattern-dots [mask-image:linear-gradient(to_bottom_left,black,transparent_60%)]"
            />
            <h2 className="text-h3">{t("factsTitle")}</h2>
            <dl className="mt-4 divide-y divide-border border-t border-border">
              {(
                [
                  [t("legalName"), siteConfig.company.legalName],
                  [t("address"), siteConfig.company.address],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="grid gap-1 py-3 sm:grid-cols-3">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="text-ink sm:col-span-2">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </Section>
      <AboutSection />
      <CoverageSection />
      <CtaBand />
    </PageTransition>
  );
}
