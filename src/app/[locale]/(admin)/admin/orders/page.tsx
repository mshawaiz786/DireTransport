import { AlertTriangle, Package, PackageCheck, PackageSearch, Search, Truck } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ExportButtons } from "@/components/admin/admin-client";
import { EmptyState } from "@/components/feedback/empty-state";
import { Skeleton } from "@/components/feedback/skeleton";
import { inputClass, labelClass, selectClass } from "@/components/forms/styles";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { ShipmentList } from "@/components/portal/shipment-list";
import { StatGrid } from "@/components/portal/stat-grid";
import { Button } from "@/components/ui/button";
import { getPathname } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getOrders } from "@/lib/api/admin";
import { TRACKING_STATES } from "@/lib/api/tracking";
import { weeklyBuckets } from "@/lib/dashboard/metrics";
import { cn } from "@/lib/utils/cn";

type Search = { q?: string; status?: string };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.orders");
  return { title: t("title") };
}

export default async function OrdersPage({ searchParams }: PageProps<"/[locale]/admin/orders">) {
  const t = await getTranslations("Admin.orders");
  return (
    <PageTransition>
      <PageHeader
        title={t("title")}
        description={t("intro")}
        actions={<ExportButtons exports={[{ id: "orders", label: "CSV" }]} />}
      />
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-36 rounded-card" />
              ))}
            </div>
            <Skeleton className="h-96 rounded-card" />
          </div>
        }
      >
        <Results searchParams={searchParams as Promise<Search>} />
      </Suspense>
    </PageTransition>
  );
}

async function Results({ searchParams }: { searchParams: Promise<Search> }) {
  const [{ q = "", status = "" }, t, tStats, format, tPortal, tStates, locale, orders] = await Promise.all([
    searchParams,
    getTranslations("Admin.orders"),
    getTranslations("TabStats"),
    getFormatter(),
    getTranslations("Portal.shipments"),
    getTranslations("Tracking.states"),
    getLocale(),
    getOrders(),
  ]);
  const query = q.trim().toLowerCase();
  const filtered = orders.filter(
    (o) =>
      (!status || o.state === status) &&
      (!query ||
        [o.trackingNumber, o.customerName, o.recipientName, o.toCity].some((v) => v.toLowerCase().includes(query))),
  );
  const delivered = orders.filter((o) => o.state === "delivered").length;
  const problems = orders.filter((o) => o.state === "exception").length;
  const active = orders.length - delivered - problems;

  return (
    <>
      <StatGrid
        items={[
          {
            key: "total",
            icon: Package,
            label: tStats("orders.total"),
            value: format.number(orders.length),
            sub: tStats("orders.totalSub"),
            series: weeklyBuckets(orders, 8).map((w) => w.count),
          },
          {
            key: "active",
            icon: Truck,
            label: tStats("orders.active"),
            value: format.number(active),
            sub: tStats("shipments.activeSub"),
          },
          {
            key: "delivered",
            icon: PackageCheck,
            label: tStats("orders.delivered"),
            value: format.number(orders.length ? delivered / orders.length : 0, { style: "percent" }),
            sub: tStats("orders.deliveredSub", { count: delivered }),
          },
          {
            key: "problems",
            icon: AlertTriangle,
            label: tStats("orders.problems"),
            value: format.number(problems),
            sub: tStats("shipments.problemsSub", { count: problems }),
          },
        ]}
      />
      <form
        action={getPathname({ href: "/admin/orders", locale: locale as AppLocale })}
        role="search"
        className="mb-6 grid gap-3 rounded-card-sm border border-border bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_14rem_auto] sm:items-end"
      >
        <div className="min-w-0">
          <label htmlFor="orders-q" className={labelClass}>
            {tPortal("search")}
          </label>
          <input
            id="orders-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder={t("searchPlaceholder")}
            className={cn(inputClass, "mt-1.5")}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor="orders-status" className={labelClass}>
            {tPortal("status")}
          </label>
          <select id="orders-status" name="status" defaultValue={status} className={cn(selectClass, "mt-1.5")}>
            <option value="">{tPortal("allStatuses")}</option>
            {[...TRACKING_STATES, "exception" as const].map((s) => (
              <option key={s} value={s}>
                {tStates(s)}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" variant="secondary">
          <Search aria-hidden="true" />
          {tPortal("apply")}
        </Button>
      </form>
      <p className="mb-4 text-sm text-muted" role="status">
        {tPortal("count", { count: filtered.length })}
      </p>
      {filtered.length ? (
        <ShipmentList shipments={filtered} detailPath="/admin/orders/[id]" showBookAgain={false} />
      ) : (
        <EmptyState icon={PackageSearch} title={tPortal("emptyTitle")} description={tPortal("emptyText")} />
      )}
    </>
  );
}
