import { getTranslations } from "next-intl/server";
import { DarkPageHeader } from "@/components/marketing/dark-page-header";
import { PageTransition } from "@/components/motion/page-transition";
import { Accordion } from "@/components/ui/accordion";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { JsonLd } from "@/lib/seo/json-ld";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("FaqPage", "/faq");

const categories = {
  booking: ["account", "steps", "change"],
  prices: ["price", "payment", "vat"],
  delivery: ["countries", "pickup", "times"],
  tracking: ["tracking", "notFound"],
  shipping: ["prohibited", "packing", "insurance"],
} as const;

/** FAQ (PAGES.md §1.13) with FAQPage structured data. */
export default async function FaqPage() {
  const t = await getTranslations("FaqPage");
  const tr = t as unknown as (key: string) => string;
  const all = Object.entries(categories).flatMap(([cat, keys]) =>
    keys.map((k) => ({ q: tr(`items.${cat}.${k}.q`), a: tr(`items.${cat}.${k}.a`) })),
  );
  return (
    <PageTransition>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: all.map(({ q, a }) => ({
            "@type": "Question",
            name: q,
            acceptedAnswer: { "@type": "Answer", text: a },
          })),
        }}
      />
      <DarkPageHeader eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <Section spacing="sm">
        <Container className="grid gap-10 lg:grid-cols-12">
          <nav aria-label={t("categoriesLabel")} className="lg:col-span-3">
            <ul className="flex flex-wrap gap-2 lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:flex-col">
              {Object.keys(categories).map((cat) => (
                <li key={cat}>
                  <a
                    href={`#faq-${cat}`}
                    className="inline-flex min-h-11 items-center rounded-pill border border-border px-4 text-sm font-semibold text-ink hover:bg-surface-muted lg:border-0"
                  >
                    {tr(`categories.${cat}`)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-12 lg:col-span-9">
            {Object.entries(categories).map(([cat, keys]) => (
              <section key={cat} id={`faq-${cat}`} aria-labelledby={`faq-${cat}-title`}>
                <h2 id={`faq-${cat}-title`} className="text-h3">
                  {tr(`categories.${cat}`)}
                </h2>
                <Accordion
                  className="mt-4"
                  name={`faq-${cat}`}
                  items={keys.map((k) => ({
                    id: k,
                    question: tr(`items.${cat}.${k}.q`),
                    answer: <p>{tr(`items.${cat}.${k}.a`)}</p>,
                  }))}
                />
              </section>
            ))}
            <div className="rounded-card bg-tint p-6">
              <h2 className="text-h3">{t("stillQuestions")}</h2>
              <ArrowLink href="/contact" className="mt-3">
                {t("contactLink")}
              </ArrowLink>
            </div>
          </div>
        </Container>
      </Section>
    </PageTransition>
  );
}
