import { Languages, MapPinned, Percent, ToggleRight } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { SettingsForm } from "@/components/admin/admin-client";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { StatGrid } from "@/components/portal/stat-grid";
import { siteConfig } from "@/config/site";
import { locales } from "@/i18n/routing";
import { getPricing } from "@/lib/api/admin";
import { getDestinations } from "@/lib/api/quote";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.settings");
  return { title: t("title") };
}

/** Feature switches (app promotion, reviews, stats, B2B) are OFF by default (PROJECT_BRIEF §6.5, §12). */
export default async function SettingsPage() {
  const [t, tStats, format, destinations, pricing] = await Promise.all([
    getTranslations("Admin.settings"),
    getTranslations("TabStats"),
    getFormatter(),
    getDestinations(),
    getPricing(),
  ]);
  const { appPromotion, reviews, stats, business } = siteConfig.features;
  const switches = [appPromotion, reviews, stats, business];
  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      <StatGrid
        items={[
          {
            key: "features",
            icon: ToggleRight,
            label: tStats("settings.features"),
            value: format.number(switches.filter(Boolean).length),
            sub: tStats("settings.featuresSub", { count: switches.length }),
          },
          {
            key: "languages",
            icon: Languages,
            label: tStats("content.languages"),
            value: format.number(locales.length),
            sub: tStats("content.languagesSub"),
          },
          {
            key: "destinations",
            icon: MapPinned,
            label: tStats("content.destinations"),
            value: format.number(destinations.length),
            sub: tStats("content.destinationsSub"),
          },
          {
            key: "vat",
            icon: Percent,
            label: tStats("pricing.vat"),
            value: format.number(pricing.vatRatePercent / 100, { style: "percent" }),
            sub: tStats("pricing.vatSub"),
          },
        ]}
      />
      <SettingsForm initial={{ appPromotion, reviews, stats, business }} />
    </PageTransition>
  );
}
