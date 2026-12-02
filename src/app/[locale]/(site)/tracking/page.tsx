import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/page-transition";
import { TrackingSearch, TrackingSkeleton } from "@/components/tracking/tracking-results";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { routing } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const requested = await rootLocale();
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const t = await getTranslations("Tracking.meta");
  // Canonical is /tracking without the query, so result URLs are never indexed separately.
  return buildPageMetadata({ locale, href: "/tracking", title: t("title"), description: t("description") });
}

/** Public tracking (PAGES.md §1.5). Static header; results stream in under Suspense with a skeleton. */
export default async function TrackingPage({ searchParams }: PageProps<"/[locale]/tracking">) {
  const t = await getTranslations("Tracking");
  return (
    <PageTransition>
      <Section spacing="sm" className="pb-16 lg:pb-24">
        <Container className="max-w-4xl">
          <h1 className="text-h1">{t("title")}</h1>
          <p className="mt-3 max-w-prose text-body-lg text-muted">{t("intro")}</p>
          <div className="mt-8">
            <Suspense fallback={<TrackingSkeleton />}>
              <TrackingSearch searchParams={searchParams as Promise<{ numbers?: string | string[] }>} />
            </Suspense>
          </div>
          <aside className="mt-12 rounded-card bg-tint p-6 sm:p-8">
            <h2 className="text-h3">{t("help.title")}</h2>
            <p className="mt-2 max-w-prose text-text">{t("help.text")}</p>
            <ArrowLink href="/contact" className="mt-4">
              {t("help.link")}
            </ArrowLink>
          </aside>
        </Container>
      </Section>
    </PageTransition>
  );
}
