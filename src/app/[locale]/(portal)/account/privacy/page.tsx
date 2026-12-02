import { BookUser, CalendarClock, Package, Receipt } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { PrivacyActions } from "@/components/portal/profile-forms";
import { StatGrid, StatGridSkeleton } from "@/components/portal/stat-grid";
import { getAddresses, getInvoices, getShipments } from "@/lib/api/account";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Portal.privacy");
  return { title: t("title"), robots: { index: false, follow: false } };
}

/** GDPR rights (PROJECT_BRIEF §6.1): data export and account deletion. */
export default async function PrivacyPage() {
  const t = await getTranslations("Portal.privacy");
  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      <Suspense fallback={<StatGridSkeleton />}>
        <PrivacyStats />
      </Suspense>
      <PrivacyActions />
    </PageTransition>
  );
}

/** KPI row (streams in: shipment records are uncached). */
async function PrivacyStats() {
  const [tStats, format, shipments, invoices, addresses] = await Promise.all([
    getTranslations("TabStats.privacy"),
    getFormatter(),
    getShipments(),
    getInvoices(),
    getAddresses(),
  ]);
  // What the account holds: exactly what the data export below would contain.
  const oldestMs = shipments.reduce((min, s) => Math.min(min, Date.parse(s.createdAt)), Infinity);
  const oldest = Number.isFinite(oldestMs) ? new Date(oldestMs) : null;
  return (
    <StatGrid
      items={[
        {
          key: "shipments",
          icon: Package,
          label: tStats("shipments"),
          value: format.number(shipments.length),
          sub: tStats("sub"),
        },
        {
          key: "invoices",
          icon: Receipt,
          label: tStats("invoices"),
          value: format.number(invoices.length),
          sub: tStats("sub"),
        },
        {
          key: "addresses",
          icon: BookUser,
          label: tStats("addresses"),
          value: format.number(addresses.length),
          sub: tStats("sub"),
        },
        {
          key: "oldest",
          icon: CalendarClock,
          label: tStats("oldest"),
          value: oldest ? format.dateTime(oldest, { month: "short", year: "numeric" }) : "–",
          sub: oldest ? format.dateTime(oldest, { dateStyle: "medium" }) : tStats("sub"),
        },
      ]}
    />
  );
}
