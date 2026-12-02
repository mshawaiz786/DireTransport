import type { ReactNode } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { PageTransition } from "@/components/motion/page-transition";
import { Container } from "@/components/ui/container";
import { legalNav } from "@/config/navigation";
import { DarkPageHeader } from "./dark-page-header";
import { LegalNav } from "./legal-nav";

/**
 * Legal page template (PAGES.md §1.18): simple header band, last-updated date, table of contents,
 * no motion. From 1024px a sticky sidebar holds the links to every legal page and this page's
 * contents, next to a prose-width text column; below 1024px both stack above the text.
 * Texts come from the client's lawyer; until then sections are placeholders.
 */
export async function LegalPage({
  namespace,
  sections,
  children,
  before,
}: {
  namespace: string;
  sections: readonly string[];
  children?: ReactNode;
  before?: ReactNode;
}) {
  const [t, tLegal, tFooter, format] = await Promise.all([
    getTranslations(namespace as never),
    getTranslations("Legal"),
    getTranslations("Footer"),
    getFormatter(),
  ]);
  const pages = legalNav.map((link) => ({ href: link.href, label: tFooter(link.key as never) }));
  const tr = t as unknown as (key: string) => string;
  return (
    <PageTransition>
      <article>
        <DarkPageHeader title={tr("title")}>
          <p className="mt-4 text-sm text-on-dark-muted">
            {tLegal("lastUpdated", { date: format.dateTime(new Date("2026-11-28"), { dateStyle: "long" }) })}
          </p>
          <p className="mt-4 inline-flex items-center gap-2.5 rounded-pill border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-on-dark">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-pill bg-brand" />
            {tLegal("lawyerNotice")}
          </p>
        </DarkPageHeader>

        <Container className="pt-10 pb-16 lg:pt-14 lg:pb-24">
          <div className="grid gap-10 lg:grid-cols-[minmax(14rem,18rem)_minmax(0,1fr)] lg:gap-16 xl:gap-24">
            <aside className="space-y-6 lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:max-h-[calc(100dvh-var(--header-height)-4rem)] lg:self-start lg:overflow-y-auto">
              <LegalNav label={tFooter("legalHeading")} links={pages} />
              <nav aria-label={tLegal("toc")} className="rounded-card border border-border bg-surface p-5">
                <p className="text-sm font-semibold text-ink">{tLegal("toc")}</p>
                <ol className="mt-3 space-y-0.5">
                  {sections.map((key, i) => (
                    <li key={key}>
                      <a
                        href={`#${key}`}
                        className="flex min-h-10 items-baseline gap-3 rounded-card-sm px-2 py-2 text-sm text-text transition-colors hover:bg-surface-muted hover:text-ink"
                      >
                        <span className="w-5 shrink-0 text-muted tabular-nums">{i + 1}.</span>
                        <span>{tr(`sections.${key}.title`)}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>

            <div className="max-w-prose min-w-0">
              {before}
              <div className="space-y-10 lg:space-y-12">
                {sections.map((key, i) => (
                  <section key={key} id={key} aria-labelledby={`${key}-title`} className="scroll-mt-28">
                    <h2 id={`${key}-title`} className="text-h3">
                      <span className="text-brand-strong">{i + 1}.</span> {tr(`sections.${key}.title`)}
                    </h2>
                    <p className="mt-3 leading-relaxed whitespace-pre-line text-text">{tr(`sections.${key}.text`)}</p>
                  </section>
                ))}
              </div>
              {children}
            </div>
          </div>
        </Container>
      </article>
    </PageTransition>
  );
}
