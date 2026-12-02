import { getTranslations } from "next-intl/server";
import { Accordion } from "@/components/ui/accordion";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { SectionIntro } from "@/components/ui/section-intro";

const keys = ["account", "price", "countries", "tracking", "prohibited"] as const;

/** Most common questions (PAGES.md §1.1 #10). FAQPage JSON-LD is added on the full FAQ page (Phase 8). */
export async function FaqPreview() {
  const t = await getTranslations("Home.faq");
  return (
    <Section aria-labelledby="home-faq-title">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:col-span-4 lg:self-start">
            <SectionIntro
              eyebrow={t("eyebrow")}
              heading={<SectionHeading title={<span id="home-faq-title">{t("title")}</span>} />}
              description={t("description")}
              className="reveal"
            />
            <ArrowLink href="/faq" className="mt-6">
              {t("viewAll")}
            </ArrowLink>
          </div>
          <Accordion
            name="home-faq"
            numbered
            className="lg:col-span-8"
            items={keys.map((key) => ({
              id: key,
              question: t(`items.${key}.q`),
              answer: <p>{t(`items.${key}.a`)}</p>,
            }))}
          />
        </div>
      </Container>
    </Section>
  );
}
