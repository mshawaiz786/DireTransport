import {
  BookOpen,
  FileText,
  Globe2,
  HelpCircle,
  Languages,
  Layers,
  MapPinned,
  Route,
  Search,
  Truck,
} from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { StatGrid } from "@/components/portal/stat-grid";
import { IconCircle } from "@/components/ui/icon-circle";
import { services } from "@/config/navigation";
import { locales } from "@/i18n/routing";
import { getDestinations } from "@/lib/api/quote";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.content");
  return { title: t("title") };
}

const types = [
  { key: "pages", icon: FileText },
  { key: "faq", icon: HelpCircle },
  { key: "blog", icon: BookOpen },
  { key: "services", icon: Globe2 },
  { key: "routes", icon: Route },
  { key: "translations", icon: Languages },
  { key: "seo", icon: Search },
] as const;

/** CMS overview (PROJECT_BRIEF §7). The editing UI depends on the CMS choice (open decision). */
export default async function ContentPage() {
  const [t, tStats, format, destinations] = await Promise.all([
    getTranslations("Admin.content"),
    getTranslations("TabStats.content"),
    getFormatter(),
    getDestinations(),
  ]);
  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      <StatGrid
        items={[
          {
            key: "languages",
            icon: Languages,
            label: tStats("languages"),
            value: format.number(locales.length),
            sub: tStats("languagesSub"),
          },
          {
            key: "services",
            icon: Truck,
            label: tStats("services"),
            value: format.number(services.length),
            sub: tStats("servicesSub"),
          },
          {
            key: "destinations",
            icon: MapPinned,
            label: tStats("destinations"),
            value: format.number(destinations.length),
            sub: tStats("destinationsSub"),
          },
          {
            key: "types",
            icon: Layers,
            label: tStats("types"),
            value: format.number(types.length),
            sub: tStats("typesSub"),
          },
        ]}
      />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {types.map(({ key, icon }) => (
          <li key={key} className="rounded-card border border-border bg-surface p-5">
            <IconCircle icon={icon} tone="tint" size="sm" />
            <h2 className="mt-4 font-semibold text-ink">{t(`types.${key}.title`)}</h2>
            <p className="mt-1 text-sm text-muted">{t(`types.${key}.text`)}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-muted">{t("cmsNote")}</p>
    </PageTransition>
  );
}
