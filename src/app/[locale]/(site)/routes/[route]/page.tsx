import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/home/cta-band";
import { Breadcrumb, PageHero } from "@/components/marketing/page-hero";
import { RoutePrices } from "@/components/marketing/route-prices";
import { PageTransition } from "@/components/motion/page-transition";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";
import { getDestinations } from "@/lib/api/quote";
import { needsCustoms } from "@/lib/booking/postcodes";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { currentLocale } from "@/lib/seo/page-meta";
import { Flag } from "@/components/ui/flag";
import { ProcessSection } from "@/components/home/process-section";

/** Enabled routes: from Germany to every other enabled destination (no thin all-pairs pages). */
export async function generateStaticParams() {
  return (await getDestinations()).filter((c) => c !== "DE").map((to) => ({ route: `de-${to.toLowerCase()}` }));
}

async function resolve(route: string) {
  const match = /^([a-z]{2})-([a-z]{2})$/.exec(route);
  if (!match) return null;
  const [from, to] = [match[1].toUpperCase(), match[2].toUpperCase()];
  const destinations = await getDestinations();
  return from === "DE" && to !== "DE" && destinations.includes(to) ? { from, to } : null;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/routes/[route]">): Promise<Metadata> {
  const { route } = await params;
  const r = await resolve(route);
  if (!r) return {};
  const [locale, t] = await Promise.all([currentLocale(), getTranslations("Destinations")]);
  const names = new Intl.DisplayNames([locale], { type: "region" });
  const vars = { from: names.of(r.from) ?? r.from, to: names.of(r.to) ?? r.to };
  return buildPageMetadata({
    locale,
    href: { pathname: "/routes/[route]", params: { route } },
    title: t("routeTitle", vars),
    description: t("routeDescription", vars),
  });
}

/** Route page, e.g. "Courier Germany → France" (PAGES.md §1.7). */
export default async function RoutePage({ params }: PageProps<"/[locale]/routes/[route]">) {
  const { route } = await params;
  const r = await resolve(route);
  if (!r) notFound();
  const [t, tNav, locale] = await Promise.all([
    getTranslations("Destinations"),
    getTranslations("Navigation"),
    getLocale(),
  ]);
  const names = new Intl.DisplayNames([locale], { type: "region" });
  const vars = { from: names.of(r.from) ?? r.from, to: names.of(r.to) ?? r.to };
  return (
    <PageTransition>
      <PageHero
        breadcrumb={
          <Breadcrumb
            items={[
              {
                label: tNav("home"),
                href: (
                  <Link href="/" className="hover:text-ink">
                    {tNav("home")}
                  </Link>
                ),
              },
              {
                label: vars.to,
                href: (
                  <Link
                    href={{ pathname: "/destinations/[country]", params: { country: r.to.toLowerCase() } }}
                    className="hover:text-ink"
                  >
                    {vars.to}
                  </Link>
                ),
              },
              { label: `${vars.from} → ${vars.to}` },
            ]}
          />
        }
        eyebrow={t("routeEyebrow")}
        title={
          <>
            <span className="mr-3 inline-flex translate-y-[0.06em] items-center gap-1.5 text-[0.8em]">
              <Flag code={r.from} />
              <Flag code={r.to} />
            </span>
            {t("routeTitle", vars)}
          </>
        }
        intro={t("routeIntro", vars)}
        actions={
          <Link
            href={{ pathname: "/book", query: { from: r.from, to: r.to } }}
            className={buttonVariants({ size: "lg" })}
          >
            {t("routeCta")}
          </Link>
        }
      />
      <Section tone="tint">
        <Container className="max-w-4xl space-y-10">
          <RoutePrices from={r.from} to={r.to} caption={t("pricesTo", vars)} />
          <div>
            <h2 className="text-h3">{t("timesTitle")}</h2>
            <p className="mt-2 text-muted">{t("times")}</p>
            <h2 className="mt-8 text-h3">{t("customsTitle")}</h2>
            <p className="mt-2 text-muted">{needsCustoms(r.from, r.to) ? t("customsNonEu") : t("customsEu")}</p>
          </div>
        </Container>
      </Section>
      <ProcessSection cta="book" />
      <CtaBand />
    </PageTransition>
  );
}
