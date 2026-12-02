import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Package,
  PackageCheck,
  PackageSearch,
  Search,
  Truck,
} from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingRegion, Skeleton } from "@/components/feedback/skeleton";
import { inputClass, labelClass, selectClass } from "@/components/forms/styles";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { ShipmentList } from "@/components/portal/shipment-list";
import { StatGrid } from "@/components/portal/stat-grid";
import { Button, buttonVariants } from "@/components/ui/button";
import { getPathname, Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getShipments } from "@/lib/api/account";
import { TRACKING_STATES } from "@/lib/api/tracking";
import { weeklyBuckets } from "@/lib/dashboard/metrics";
import { cn } from "@/lib/utils/cn";

const PAGE_SIZE = 10;
type Search = { q?: string; status?: string; page?: string };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Portal.shipments");
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function ShipmentsPage({ searchParams }: PageProps<"/[locale]/account/shipments">) {
  const t = await getTranslations("Portal.shipments");
  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      <Suspense fallback={<ListSkeleton />}>
        <Results searchParams={searchParams as Promise<Search>} />
      </Suspense>
    </PageTransition>
  );
}

async function ListSkeleton() {
  const t = await getTranslations("Feedback");
  return (
    <LoadingRegion label={t("loading")} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-36 rounded-card" />
        ))}
      </div>
      <Skeleton className="h-24" />
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-16" />
      ))}
    </LoadingRegion>
  );
}

/** Search + status filter (GET form: shareable, works without JS) + list + pagination. */
async function Results({ searchParams }: { searchParams: Promise<Search> }) {
  const [{ q = "", status = "", page = "1" }, t, tStats, format, tStates, locale, all] = await Promise.all([
    searchParams,
    getTranslations("Portal.shipments"),
    getTranslations("TabStats.shipments"),
    getFormatter(),
    getTranslations("Tracking.states"),
    getLocale(),
    getShipments(),
  ]);
  const query = q.trim().toLowerCase();
  const filtered = all.filter(
    (s) =>
      (!status || s.state === status) &&
      (!query ||
        [s.trackingNumber, s.recipientName, s.toCity, s.fromCity].some((v) => v.toLowerCase().includes(query))),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(pages, Math.max(1, Number(page) || 1));
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const pageHref = (n: number) => ({
    pathname: "/account/shipments" as const,
    query: { ...(q && { q }), ...(status && { status }), page: String(n) },
  });

  // KPIs describe the whole account, not the filtered list.
  const delivered = all.filter((s) => s.state === "delivered").length;
  const problems = all.filter((s) => s.state === "exception").length;
  const onTheWay = all.length - delivered - problems;

  return (
    <>
      <StatGrid
        items={[
          {
            key: "total",
            icon: Package,
            label: tStats("total"),
            value: format.number(all.length),
            sub: tStats("totalSub"),
            series: weeklyBuckets(all, 8).map((w) => w.count),
          },
          {
            key: "active",
            icon: Truck,
            label: tStats("active"),
            value: format.number(onTheWay),
            sub: tStats("activeSub"),
          },
          {
            key: "delivered",
            icon: PackageCheck,
            label: tStats("delivered"),
            value: format.number(delivered),
            sub: tStats("deliveredSub", {
              percent: format.number(all.length ? delivered / all.length : 0, { style: "percent" }),
            }),
          },
          {
            key: "problems",
            icon: AlertTriangle,
            label: tStats("problems"),
            value: format.number(problems),
            sub: tStats("problemsSub", { count: problems }),
          },
        ]}
      />
      <form
        action={getPathname({ href: "/account/shipments", locale: locale as AppLocale })}
        role="search"
        className="mb-6 grid gap-3 rounded-card-sm border border-border bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_14rem_auto] sm:items-end"
      >
        <div className="min-w-0">
          <label htmlFor="shipments-q" className={labelClass}>
            {t("search")}
          </label>
          <input
            id="shipments-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder={t("searchPlaceholder")}
            className={cn(inputClass, "mt-1.5")}
          />
        </div>
        <div className="min-w-0">
          <label htmlFor="shipments-status" className={labelClass}>
            {t("status")}
          </label>
          <select id="shipments-status" name="status" defaultValue={status} className={cn(selectClass, "mt-1.5")}>
            <option value="">{t("allStatuses")}</option>
            {[...TRACKING_STATES, "exception" as const].map((state) => (
              <option key={state} value={state}>
                {tStates(state)}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" variant="secondary">
          <Search aria-hidden="true" />
          {t("apply")}
        </Button>
      </form>

      <p className="mb-4 text-sm text-muted" role="status">
        {t("count", { count: filtered.length })}
      </p>

      {visible.length ? (
        <ShipmentList shipments={visible} />
      ) : (
        <EmptyState
          icon={PackageSearch}
          title={t("emptyTitle")}
          description={t("emptyText")}
          action={
            <Link href="/account/shipments" className={buttonVariants({ variant: "secondary" })}>
              {t("clearFilters")}
            </Link>
          }
        />
      )}

      {pages > 1 ? (
        <nav aria-label={t("pagination")} className="mt-6 flex items-center justify-between gap-4">
          {current > 1 ? (
            <Link href={pageHref(current - 1)} className={buttonVariants({ variant: "secondary", size: "sm" })}>
              <ChevronLeft aria-hidden="true" />
              {t("previous")}
            </Link>
          ) : (
            <span />
          )}
          <p className="text-sm text-muted">{t("pageOf", { current, total: pages })}</p>
          {current < pages ? (
            <Link href={pageHref(current + 1)} className={buttonVariants({ variant: "secondary", size: "sm" })}>
              {t("next")}
              <ChevronRight aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </>
  );
}
