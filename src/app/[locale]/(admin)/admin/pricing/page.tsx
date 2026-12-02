import { Euro, Percent, Scale, SlidersHorizontal } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { PricingEditor } from "@/components/admin/admin-client";
import { Alert } from "@/components/feedback/alert";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { StatGrid } from "@/components/portal/stat-grid";
import { getPricing } from "@/lib/api/admin";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.pricing");
  return { title: t("title") };
}

/** Pricing engine UI (PROJECT_BRIEF §7). Changes go live on the site immediately once the API exists. */
export default async function PricingPage() {
  const [t, tStats, format, pricing] = await Promise.all([
    getTranslations("Admin.pricing"),
    getTranslations("TabStats.pricing"),
    getFormatter(),
    getPricing(),
  ]);
  const active = pricing.surcharges.filter((s) => s.active).length;
  const maxKg = Math.max(0, ...pricing.brackets.map((b) => b.maxKg));
  const lowest = Math.min(...pricing.brackets.map((b) => b.basePriceMinor));
  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      <StatGrid
        items={[
          {
            key: "brackets",
            icon: Scale,
            label: tStats("brackets"),
            value: format.number(pricing.brackets.length),
            sub: tStats("bracketsSub", { kg: format.number(maxKg) }),
          },
          {
            key: "surcharges",
            icon: SlidersHorizontal,
            label: tStats("surcharges"),
            value: format.number(active),
            sub: tStats("surchargesSub", { count: pricing.surcharges.length }),
          },
          {
            key: "vat",
            icon: Percent,
            label: tStats("vat"),
            value: format.number(pricing.vatRatePercent / 100, { style: "percent" }),
            sub: tStats("vatSub"),
          },
          {
            key: "base",
            icon: Euro,
            label: tStats("base"),
            value: Number.isFinite(lowest) ? format.number(lowest / 100, { style: "currency", currency: "EUR" }) : "–",
            sub: tStats("baseSub"),
          },
        ]}
      />
      <Alert tone="info" live={false} className="mb-6" title={t("liveNote")} />
      <PricingEditor
        brackets={pricing.brackets}
        surcharges={pricing.surcharges}
        vatRatePercent={pricing.vatRatePercent}
      />
    </PageTransition>
  );
}
