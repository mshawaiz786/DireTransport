import { Ban, Building2, Euro, Users } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { StatGrid, StatGridSkeleton } from "@/components/portal/stat-grid";
import { Skeleton } from "@/components/feedback/skeleton";
import { StatusBadge, statusIcons } from "@/components/ui/status-badge";
import { Link } from "@/i18n/navigation";
import { getCustomers } from "@/lib/api/admin";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.customers");
  return { title: t("title") };
}

export default async function CustomersPage() {
  const t = await getTranslations("Admin.customers");
  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      <Suspense
        fallback={
          <>
            <StatGridSkeleton />
            <Skeleton className="h-80 rounded-card-sm" />
          </>
        }
      >
        <CustomersContent />
      </Suspense>
    </PageTransition>
  );
}

/** Records are uncached, so the KPIs and the list stream in below the header. */
async function CustomersContent() {
  const [t, tStats, format, customers] = await Promise.all([
    getTranslations("Admin.customers"),
    getTranslations("TabStats.customers"),
    getFormatter(),
    getCustomers(),
  ]);
  const business = customers.filter((c) => c.type === "business").length;
  const averageMinor = customers.length
    ? Math.round(customers.reduce((s, c) => s + c.spentMinor, 0) / customers.length)
    : 0;
  return (
    <>
      <StatGrid
        items={[
          {
            key: "total",
            icon: Users,
            label: tStats("total"),
            value: format.number(customers.length),
            sub: tStats("totalSub"),
          },
          {
            key: "business",
            icon: Building2,
            label: tStats("business"),
            value: format.number(business),
            sub: tStats("businessSub", {
              percent: format.number(customers.length ? business / customers.length : 0, { style: "percent" }),
            }),
          },
          {
            key: "average",
            icon: Euro,
            label: tStats("average"),
            value: format.number(averageMinor / 100, { style: "currency", currency: "EUR" }),
            sub: tStats("averageSub"),
          },
          {
            key: "blocked",
            icon: Ban,
            label: tStats("blocked"),
            value: format.number(customers.filter((c) => c.blocked).length),
            sub: tStats("blockedSub"),
          },
        ]}
      />
      <ul className="divide-y divide-border rounded-card-sm border border-border bg-surface">
        {customers.map((c) => (
          <li key={c.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <Link
                href={{ pathname: "/admin/customers/[id]", params: { id: c.id } }}
                className="font-semibold text-brand-strong underline-offset-4 hover:underline"
              >
                {c.name}
              </Link>
              <p className="text-sm break-all text-muted">{c.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="text-text">{t(`type.${c.type}`)}</span>
              <span className="text-text tabular-nums">{t("orders", { count: c.orders })}</span>
              <span className="font-semibold text-ink tabular-nums">
                {format.number(c.spentMinor / 100, { style: "currency", currency: "EUR" })}
              </span>
              {c.blocked ? (
                <StatusBadge tone="error" icon={statusIcons.AlertTriangle}>
                  {t("blocked")}
                </StatusBadge>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
