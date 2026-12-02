import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  Euro,
  Package,
  PieChart,
  Route,
  Tags,
  TrendingUp,
  Truck,
} from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Kpi } from "@/components/admin/kpi";
import { AreaChart, Gauge } from "@/components/dashboard/charts";
import { ShipmentTracker } from "@/components/dashboard/shipment-tracker";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { ShipmentList } from "@/components/portal/shipment-list";
import { PanelCard, type StatTrend } from "@/components/portal/stat-card";
import { ArrowLink } from "@/components/ui/arrow-link";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getOrders } from "@/lib/api/admin";
import { monthSplit, referenceDate, trend, weeklyBuckets, type Trend } from "@/lib/dashboard/metrics";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.dashboard");
  return { title: t("title") };
}

const ACTIVE = ["booked", "picked_up", "in_transit", "out_for_delivery"];

/**
 * Admin dashboard (PAGES.md §5), Shippera-style layout: KPIs with trends, revenue chart,
 * revenue-by-service gauge, latest orders table, live shipment tracking, problems, top routes.
 * Every figure is computed from the orders API (src/lib/dashboard/metrics.ts).
 */
export default async function AdminDashboard() {
  const [t, format, orders] = await Promise.all([getTranslations("Admin.dashboard"), getFormatter(), getOrders()]);
  const money = (minor: number, digits = 0) =>
    format.number(minor / 100, { style: "currency", currency: "EUR", maximumFractionDigits: digits });
  const sum = (list: typeof orders) => list.reduce((s, o) => s + o.totalMinor, 0);

  const ref = referenceDate(orders);
  const { current, previous } = monthSplit(orders, ref);
  const weeks = weeklyBuckets(orders, 8, (o) => o.totalMinor, ref);

  const toStat = (tr: Trend, kind: "count" | "percent", upIsGood = true): StatTrend => ({
    direction: tr.direction,
    upIsGood,
    value:
      kind === "count" || tr.percent === null
        ? format.number(tr.direction === "down" ? -tr.diff : tr.diff, { signDisplay: "exceptZero" })
        : format.number((tr.direction === "down" ? -tr.percent : tr.percent) / 100, {
            style: "percent",
            signDisplay: "exceptZero",
          }),
    label: t("vsLastMonth"),
  });

  const active = orders.filter((o) => ACTIVE.includes(o.state));
  const inTransit = orders.filter((o) => ["picked_up", "in_transit", "out_for_delivery"].includes(o.state));
  const problems = orders.filter((o) => o.state === "exception");
  const featured = active.find((o) => o.state === "in_transit") ?? active[0];

  const standard = sum(orders.filter((o) => o.serviceLevel === "standard"));
  const express = sum(orders.filter((o) => o.serviceLevel === "express"));
  const total = standard + express || 1;

  const routes = Object.entries(
    orders.reduce<Record<string, number>>((acc, o) => {
      const key = `${o.fromCity} → ${o.toCity}`;
      return { ...acc, [key]: (acc[key] ?? 0) + 1 };
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const topCount = routes[0]?.[1] ?? 1;

  const weekLabel = (d: Date) => format.dateTime(d, { day: "numeric", month: "short", timeZone: "UTC" });

  return (
    <PageTransition>
      <PageHeader
        title={t("title")}
        description={t("intro")}
        actions={
          <>
            <p className="inline-flex min-h-11 items-center gap-2 rounded-card-sm border border-border bg-surface px-3.5 text-sm font-medium text-ink shadow-soft">
              <CalendarDays aria-hidden="true" className="size-4 text-muted" />
              <span className="sr-only">{t("period")}: </span>
              {format.dateTime(ref, { month: "long", year: "numeric", timeZone: "UTC" })}
            </p>
            <Link
              href="/admin/reports"
              className={buttonVariants({ variant: "secondary", className: "border-border" })}
            >
              <BarChart3 aria-hidden="true" />
              {t("reports")}
            </Link>
            <Link href="/admin/pricing" className={buttonVariants()}>
              <Tags aria-hidden="true" />
              {t("pricing")}
            </Link>
          </>
        }
      />

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <li>
          <Kpi
            icon={Package}
            label={t("ordersMonth")}
            value={format.number(current.length)}
            trend={toStat(trend(current.length, previous.length), "count")}
            series={weeks.map((w) => w.count)}
          />
        </li>
        <li>
          <Kpi
            icon={Euro}
            label={t("revenueMonth")}
            value={money(sum(current))}
            trend={toStat(trend(sum(current), sum(previous)), "percent")}
            series={weeks.map((w) => w.sum)}
          />
        </li>
        <li>
          <Kpi
            icon={Truck}
            label={t("inTransit")}
            value={format.number(inTransit.length)}
            hint={t("activeOrders", { count: active.length })}
          />
        </li>
        <li>
          <Kpi
            icon={AlertTriangle}
            label={t("issues")}
            value={format.number(problems.length)}
            hint={problems.length ? t("issuesHint") : t("noIssues")}
          />
        </li>
      </ul>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <PanelCard
            className="h-full"
            id="admin-revenue"
            icon={TrendingUp}
            title={t("chartTitle")}
            meta={t("chartMeta")}
          >
            <AreaChart
              id="admin-revenue-chart"
              caption={t("chartTitle")}
              seriesLabel={t("seriesRevenue")}
              formatTick={(v) => money(v)}
              points={weeks.map((w) => ({
                label: weekLabel(w.start),
                value: w.sum,
                valueLabel: `${money(w.sum, 2)} · ${t("ordersCount", { count: w.count })}`,
              }))}
            />
          </PanelCard>
        </div>
        <div className="min-w-0 xl:col-span-4">
          <PanelCard className="h-full" id="admin-split" icon={PieChart} title={t("splitTitle")} meta={t("splitMeta")}>
            <Gauge
              segments={[
                { key: "standard", value: standard, tone: "brand" },
                { key: "express", value: express, tone: "ink" },
              ]}
              center={
                <>
                  <p className="text-sm text-muted">{t("total")}</p>
                  <p className="text-h3 text-ink tabular-nums">{money(standard + express)}</p>
                </>
              }
            />
            <dl className="mt-5 grid grid-cols-2 gap-3">
              {(
                [
                  ["standard", standard, "bg-brand"],
                  ["express", express, "bg-ink"],
                ] as const
              ).map(([key, value, dot]) => (
                <div key={key} className="rounded-card-sm border border-border p-3">
                  <dt className="flex items-center gap-2 text-sm text-muted">
                    <span aria-hidden="true" className={`size-2.5 rounded-pill ${dot}`} />
                    {t(`service.${key}`)}
                  </dt>
                  <dd className="mt-1 font-semibold text-ink tabular-nums">
                    {money(value)}{" "}
                    <span className="text-sm font-normal text-muted">
                      {format.number(value / total, { style: "percent" })}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </PanelCard>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {featured ? (
          <ShipmentTracker
            id="admin-tracker"
            className="md:row-span-2 xl:row-span-1"
            shipment={featured}
            detailPath="/admin/orders/[id]"
          />
        ) : null}
        <div className="grid min-w-0 content-start gap-4 xl:col-span-2 xl:grid-cols-2">
          <PanelCard
            id="admin-attention"
            icon={AlertTriangle}
            title={t("attention")}
            meta={t("attentionCount", { count: problems.length })}
          >
            {problems.length ? (
              <ul className="space-y-2">
                {problems.slice(0, 5).map((o) => (
                  <li key={o.id}>
                    <Link
                      href={{ pathname: "/admin/orders/[id]", params: { id: o.id } }}
                      className="group flex min-h-16 items-center gap-3 rounded-card-sm border border-error/20 bg-error-soft px-3 py-2.5 hover:border-error/40"
                    >
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-pill bg-surface text-error">
                        <AlertTriangle aria-hidden="true" className="size-4.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold break-all text-ink">{o.trackingNumber}</span>
                        <span className="block truncate text-sm text-text">
                          {o.fromCity} → {o.toCity} · {o.customerName}
                        </span>
                      </span>
                      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="flex items-center gap-2 text-muted">
                <CircleCheck aria-hidden="true" className="size-5 text-success" />
                {t("noIssues")}
              </p>
            )}
          </PanelCard>
          <PanelCard id="admin-routes" icon={Route} title={t("topRoutes")}>
            <ol className="space-y-4">
              {routes.slice(0, 5).map(([route, count]) => (
                <li key={route} className="text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium text-text">{route}</span>
                    <span className="font-semibold text-ink tabular-nums">{format.number(count)}</span>
                  </div>
                  {/* Share of the busiest route: decorative, the number above carries the value. */}
                  <span aria-hidden="true" className="mt-2 block h-2 overflow-hidden rounded-pill bg-surface-muted">
                    <span
                      className="block h-full rounded-pill bg-linear-to-r from-brand/50 to-brand"
                      style={{ width: `${Math.round((count / topCount) * 100)}%` }}
                    />
                  </span>
                </li>
              ))}
            </ol>
          </PanelCard>
        </div>
      </div>

      <PanelCard
        className="mt-4"
        id="admin-recent"
        icon={Package}
        title={t("recent")}
        meta={t("recentMeta")}
        action={<ArrowLink href="/admin/orders">{t("allOrders")}</ArrowLink>}
      >
        <ShipmentList shipments={orders.slice(0, 6)} detailPath="/admin/orders/[id]" showBookAgain={false} flush />
      </PanelCard>
    </PageTransition>
  );
}
