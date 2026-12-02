import { CalendarRange, Euro, Package, ReceiptText } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ExportButtons } from "@/components/admin/admin-client";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { StatGrid, StatGridSkeleton } from "@/components/portal/stat-grid";
import { Skeleton } from "@/components/feedback/skeleton";
import { getOrders } from "@/lib/api/admin";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.reports");
  return { title: t("title") };
}

/** Bookings per week as an accessible bar chart (figure + data table fallback). */
export default async function ReportsPage() {
  const t = await getTranslations("Admin.reports");
  return (
    <PageTransition>
      <PageHeader
        title={t("title")}
        description={t("intro")}
        actions={<ExportButtons exports={[{ id: "reports", label: "CSV" }]} />}
      />
      <Suspense
        fallback={
          <>
            <StatGridSkeleton />
            <Skeleton className="h-72 rounded-card" />
          </>
        }
      >
        <ReportsContent />
      </Suspense>
    </PageTransition>
  );
}

/** Records are uncached, so the KPIs and the list stream in below the header. */
async function ReportsContent() {
  const [t, tStats, format, orders] = await Promise.all([
    getTranslations("Admin.reports"),
    getTranslations("TabStats.reports"),
    getFormatter(),
    getOrders(),
  ]);
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const end = Date.UTC(2026, 10, 28) - i * 7 * 86400_000;
    const inWeek = orders.filter((o) => {
      const at = new Date(o.createdAt).getTime();
      return at <= end && at > end - 7 * 86400_000;
    });
    return {
      label: format.dateTime(new Date(end), { day: "numeric", month: "short" }),
      count: inWeek.length,
      revenue: inWeek.reduce((s, o) => s + o.totalMinor, 0),
    };
  }).reverse();
  const max = Math.max(1, ...weeks.map((w) => w.count));
  const bookings = weeks.reduce((s, w) => s + w.count, 0);
  const revenue = weeks.reduce((s, w) => s + w.revenue, 0);
  const money = (minor: number) => format.number(minor / 100, { style: "currency", currency: "EUR" });

  return (
    <>
      <StatGrid
        items={[
          {
            key: "bookings",
            icon: Package,
            label: tStats("bookings"),
            value: format.number(bookings),
            series: weeks.map((w) => w.count),
          },
          {
            key: "revenue",
            icon: Euro,
            label: tStats("revenue"),
            value: money(revenue),
            series: weeks.map((w) => w.revenue),
          },
          {
            key: "weekly",
            icon: CalendarRange,
            label: tStats("weekly"),
            value: format.number(bookings / weeks.length, { maximumFractionDigits: 1 }),
            sub: tStats("weeklySub"),
          },
          {
            key: "aov",
            icon: ReceiptText,
            label: tStats("aov"),
            value: money(bookings ? Math.round(revenue / bookings) : 0),
            sub: tStats("aovSub"),
          },
        ]}
      />
      <figure className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <figcaption className="font-semibold text-ink">{t("bookingsPerWeek")}</figcaption>
        <div aria-hidden="true" className="mt-6 flex h-48 items-end gap-2 sm:gap-4">
          {weeks.map((w) => (
            <div key={w.label} className="flex min-w-0 flex-1 flex-col items-center gap-2">
              <span className="text-sm font-semibold text-ink tabular-nums">{w.count}</span>
              <div
                className="w-full rounded-t-card-sm bg-brand"
                style={{ height: `${(w.count / max) * 100}%`, minHeight: w.count ? 4 : 0 }}
              />
              <span className="truncate text-xs text-muted">{w.label}</span>
            </div>
          ))}
        </div>
        {/* Data table: the accessible version of the chart. */}
        <table className="sr-only">
          <caption>{t("bookingsPerWeek")}</caption>
          <thead>
            <tr>
              <th scope="col">{t("week")}</th>
              <th scope="col">{t("bookings")}</th>
              <th scope="col">{t("revenue")}</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w) => (
              <tr key={w.label}>
                <th scope="row">{w.label}</th>
                <td>{w.count}</td>
                <td>{format.number(w.revenue / 100, { style: "currency", currency: "EUR" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </figure>
      <p className="mt-4 text-sm text-muted">{t("demoNote")}</p>
    </>
  );
}
