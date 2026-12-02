import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ContactForm } from "@/components/marketing/contact-form";
import { FeatureVisual } from "@/components/marketing/feature-visuals";
import { PageHero } from "@/components/marketing/page-hero";
import { PageTransition } from "@/components/motion/page-transition";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { siteConfig } from "@/config/site";
import { metaFrom } from "@/lib/seo/page-meta";
import { ProcessSection } from "@/components/home/process-section";

export const generateMetadata = () => metaFrom("BusinessPage", "/business");

const benefits = ["invoicing", "einvoice", "team", "vat"] as const;

/** Business customers (PAGES.md §1.9). Only when B2B is confirmed (Open Question 2). */
export default async function BusinessPage() {
  if (!siteConfig.features.business) notFound();
  const t = await getTranslations("BusinessPage");
  return (
    <PageTransition>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        imageId="IMG-007"
        imageAlt={t("imageAlt")}
      />
      <Section tone="tint">
        <Container>
          <h2 className="text-h2">{t("benefitsTitle")}</h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((key, i) => (
              <li
                key={key}
                className="reveal rounded-card border border-border bg-surface p-2 pb-6"
                style={{ "--reveal-index": i } as React.CSSProperties}
              >
                <FeatureVisual name={key} />
                <h3 className="mt-5 px-4 text-h3">{t(`benefits.${key}.title`)}</h3>
                <p className="mt-2 px-4 text-muted">{t(`benefits.${key}.text`)}</p>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <ProcessSection cta="book" />
      <Section>
        <Container className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-h2">{t("contactTitle")}</h2>
            <p className="mt-3 text-muted">{t("contactText")}</p>
          </div>
          <div className="lg:col-span-7">
            <ContactForm defaultTopic="business" />
          </div>
        </Container>
      </Section>
    </PageTransition>
  );
}
