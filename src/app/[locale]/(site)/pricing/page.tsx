import { Info } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { CtaBand } from "@/components/home/cta-band";
import { PageHero } from "@/components/marketing/page-hero";
import { PageTransition } from "@/components/motion/page-transition";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";
import { getPriceTable } from "@/lib/api/quote";
import { metaFrom } from "@/lib/seo/page-meta";
import { ProcessSection } from "@/components/home/process-section";

export const generateMetadata = () => metaFrom("PricingPage", "/pricing");

/** Transparent price overview (PAGES.md §1.4). Prices come from the pricing engine (demo until the API exists). */
export default async function PricingPage() {
  const [t, format, table] = await Promise.all([getTranslations("PricingPage"), getFormatter(), getPriceTable()]);
  const money = (minor: number | null) =>
    minor === null ? "–" : format.number(minor / 100, { style: "currency", currency: "EUR" });

  return (
    <PageTransition>
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        intro={t("intro")}
        art="open-doors"
        actions={
          <Link href="/book" className={buttonVariants({ size: "lg" })}>
            {t("cta")}
          </Link>
        }
      />
      <Section spacing="sm">
        <Container className="max-w-4xl">
          <div
            role="region"
            aria-label={t("tableTitle")}
            tabIndex={0}
            className="relative overflow-x-auto rounded-card border border-border"
          >
            <table className="w-full min-w-120 text-left">
              <caption className="p-5 text-left text-h3">{t("tableTitle")}</caption>
              <thead className="bg-surface-muted text-sm text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">
                    {t("weight")}
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    {t("domestic")}
                  </th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">
                    {t("eu")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {table.rows.map(({ weight: w, domesticMinor, euMinor }) => (
                  <tr key={w.id}>
                    <th scope="row" className="px-5 py-4 font-semibold text-ink">
                      {t("upTo", { weight: format.number(w.maxKg) })}
                    </th>
                    <td className="px-5 py-4 text-right text-ink tabular-nums">{money(domesticMinor)}</td>
                    <td className="px-5 py-4 text-right text-ink tabular-nums">{money(euMinor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted">{t("vatNote")}</p>
          {table.isDemo ? (
            <p className="mt-2 flex items-start gap-1.5 text-sm font-semibold text-warning">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {t("demoNotice")}
            </p>
          ) : null}
          <h2 className="mt-12 text-h2">{t("surchargesTitle")}</h2>
          <p className="mt-3 max-w-prose text-muted">{t("surcharges")}</p>
        </Container>
      </Section>
      <ProcessSection cta="book" />
      <CtaBand />
    </PageTransition>
  );
}
