import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/marketing/page-hero";
import { PageTransition } from "@/components/motion/page-transition";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

/**
 * Help-article template (packing guide, prohibited items, insurance): hero, table of
 * contents, prose sections. Content lives in messages under `<namespace>.sections.*`.
 */
export async function ArticlePage({ namespace, sections }: { namespace: string; sections: readonly string[] }) {
  const t = await getTranslations(namespace as never);
  const tr = t as unknown as (key: string) => string;
  return (
    <PageTransition>
      <PageHero eyebrow={tr("eyebrow")} title={tr("title")} intro={tr("intro")} />
      <Section spacing="sm" className="pb-16 lg:pb-24">
        <Container className="grid gap-10 lg:grid-cols-12">
          <nav aria-label={tr("tocLabel")} className="lg:col-span-3">
            <p className="text-sm font-semibold text-muted">{tr("tocLabel")}</p>
            <ol className="mt-3 space-y-1 lg:sticky lg:top-[calc(var(--header-height)+2rem)]">
              {sections.map((key) => (
                <li key={key}>
                  <a
                    href={`#${key}`}
                    className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-strong underline-offset-4 hover:underline"
                  >
                    {tr(`sections.${key}.title`)}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <div className="max-w-prose space-y-10 lg:col-span-9">
            {sections.map((key) => (
              <section key={key} id={key} aria-labelledby={`${key}-title`} className="scroll-mt-28">
                <h2 id={`${key}-title`} className="text-h2">
                  {tr(`sections.${key}.title`)}
                </h2>
                <p className="mt-4 text-body-lg text-text">{tr(`sections.${key}.text`)}</p>
              </section>
            ))}
          </div>
        </Container>
      </Section>
    </PageTransition>
  );
}
