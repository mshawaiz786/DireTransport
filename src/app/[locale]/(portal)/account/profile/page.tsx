import { Euro, Languages, Package, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { StatGrid, StatGridSkeleton } from "@/components/portal/stat-grid";
import { ProfileForms } from "@/components/portal/profile-forms";
import { getAccount, getShipments } from "@/lib/api/account";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Portal.profile");
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function ProfilePage() {
  const [t, account] = await Promise.all([getTranslations("Portal.profile"), getAccount()]);
  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      <Suspense fallback={<StatGridSkeleton />}>
        <ProfileStats />
      </Suspense>
      <ProfileForms name={account.name} email={account.email} phone={account.phone} />
    </PageTransition>
  );
}

/** KPI row (streams in: shipment records are uncached). */
async function ProfileStats() {
  const [tStats, format, locale, account, shipments] = await Promise.all([
    getTranslations("TabStats.profile"),
    getFormatter(),
    getLocale(),
    getAccount(),
    getShipments(),
  ]);
  const languageName = new Intl.DisplayNames([locale], { type: "language" }).of(account.locale) ?? account.locale;
  return (
    <StatGrid
      items={[
        {
          key: "shipments",
          icon: Package,
          label: tStats("shipments"),
          value: format.number(shipments.length),
        },
        {
          key: "spent",
          icon: Euro,
          label: tStats("spent"),
          value: format.number(shipments.reduce((s, x) => s + x.totalMinor, 0) / 100, {
            style: "currency",
            currency: "EUR",
          }),
          sub: tStats("spentSub"),
        },
        {
          key: "language",
          icon: Languages,
          label: tStats("language"),
          value: <span className="capitalize">{languageName}</span>,
          sub: tStats("languageSub"),
        },
        {
          key: "type",
          icon: UserRound,
          label: tStats("type"),
          value: tStats(account.isBusiness ? "business" : "private"),
        },
      ]}
    />
  );
}
