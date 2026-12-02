import {
  ChevronRight,
  Euro,
  TrendingUp,
  CircleCheck,
  MapPinned,
  Package,
  PackageCheck,
  Plus,
  Receipt,
  TriangleAlert,
  Truck,
  type LucideIcon,
  Bell,
} from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import type { ComponentProps } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { ShipmentList } from "@/components/portal/shipment-list";
import { PanelCard, StatCard, type StatTrend } from "@/components/portal/stat-card";
import { AreaChart } from "@/components/dashboard/charts";
import { ShipmentTracker } from "@/components/dashboard/shipment-tracker";
import { monthSplit, referenceDate, trend, weeklyBuckets, type Trend } from "@/lib/dashboard/metrics";
import { ShipmentStatus } from "@/components/shipments/shipment-status";
import { ArrowLink } from "@/components/ui/arrow-link";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getAccount, getInvoices, getShipments } from "@/lib/api/account";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Portal.dashboard");
  return { title: t("title"), robots: { index: false, follow: false } };
}

type AttentionItem = {
  key: string;
  icon: LucideIcon;
  title: string;
  text: string;
  href: ComponentProps<typeof Link>["href"];
};

/** Portal dashboard (PAGES.md §4): stats, active shipments, items needing attention, recent shipments. */
export default async function DashboardPage() {
  const [t, format, account, shipments, invoices] = await Promise.all([
    getTranslations("Portal.dashboard"),
    getFormatter(),
    getAccount(),
    getShipments(),
    getInvoices(),
  ]);
  const active = shipments.filter((s) => s.state !== "delivered");
  const ref = referenceDate(shipments);
  const month = monthSplit(shipments, ref);
  const weeks = weeklyBuckets(shipments, 8, (s) => s.totalMinor, ref);
  const spent = (list: typeof shipments) => list.reduce((sum, s) => sum + s.totalMinor, 0);
  const deliveredIn = (list: typeof shipments) => list.filter((s) => s.state === "delivered").length;
  const featured =
    active.find((s) => s.state === "in_transit") ?? active.find((s) => s.state !== "exception") ?? active[0];
  const toStat = (tr: Trend, kind: "count" | "percent"): StatTrend => ({
    direction: tr.direction,
    value:
      kind === "count" || tr.percent === null
        ? format.number(tr.direction === "down" ? -tr.diff : tr.diff, { signDisplay: "exceptZero" })
        : format.number((tr.direction === "down" ? -tr.percent : tr.percent) / 100, {
            style: "percent",
            signDisplay: "exceptZero",
          }),
    label: t("vsLastMonth"),
  });
  const open = invoices.filter((i) => i.status === "open");
  const openTotal = open.reduce((sum, i) => sum + i.totalMinor, 0);
  const money = (minor: number) => format.number(minor / 100, { style: "currency", currency: "EUR" });
  const date = (iso: string) => format.dateTime(new Date(iso), { dateStyle: "medium" });

  const attention: AttentionItem[] = [
    ...shipments
      .filter((s) => s.state === "exception")
      .map((s) => ({
        key: `problem-${s.id}`,
        icon: TriangleAlert,
        title: t("attention.problem", { number: s.trackingNumber }),
        text: `${s.fromCity} → ${s.toCity}`,
        href: { pathname: "/account/shipments/[id]" as const, params: { id: s.id } },
      })),
    ...open.map((i) => ({
      key: `invoice-${i.id}`,
      icon: Receipt,
      title: t("attention.pay", { number: i.number }),
      text: t("attention.payText", { amount: money(i.totalMinor), date: date(i.issuedAt) }),
      href: "/account/invoices" as const,
    })),
  ];

  return (
    <PageTransition>
      <PageHeader
        title={t("greeting", { name: account.name.split(" ")[0] })}
        description={t("intro")}
        actions={
          <>
            <Link href="/tracking" className={buttonVariants({ variant: "secondary", className: "border-border" })}>
              <MapPinned aria-hidden="true" />
              {t("track")}
            </Link>
            <Link href="/book" className={buttonVariants()}>
              <Plus aria-hidden="true" />
              {t("bookNew")}
            </Link>
          </>
        }
      />

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <li>
          <StatCard
            icon={Truck}
            label={t("stats.active.label")}
            value={format.number(active.length)}
            sub={t("stats.active.sub")}
            series={weeks.map((w) => w.count)}
          />
        </li>
        <li>
          <StatCard
            icon={PackageCheck}
            label={t("stats.delivered.labelMonth")}
            value={format.number(deliveredIn(month.current))}
            trend={toStat(trend(deliveredIn(month.current), deliveredIn(month.previous)), "count")}
          />
        </li>
        <li>
          <StatCard
            icon={Euro}
            label={t("stats.spent.label")}
            value={money(spent(month.current))}
            trend={toStat(trend(spent(month.current), spent(month.previous)), "percent")}
            series={weeks.map((w) => w.sum)}
          />
        </li>
        <li>
          <StatCard
            icon={Receipt}
            label={t("stats.invoices.label")}
            value={money(openTotal)}
            sub={open.length ? t("stats.invoices.subOpen", { count: open.length }) : t("stats.invoices.subNone")}
          />
        </li>
      </ul>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <div className="grid min-w-0 content-start gap-4 xl:col-span-8">
          <PanelCard id="activity-title" icon={TrendingUp} title={t("chart.title")} meta={t("chart.meta")}>
            <AreaChart
              id="portal-activity"
              caption={t("chart.title")}
              seriesLabel={t("chart.series")}
              formatTick={(v) =>
                format.number(v / 100, { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
              }
              points={weeks.map((w) => ({
                label: format.dateTime(w.start, { day: "numeric", month: "short", timeZone: "UTC" }),
                value: w.sum,
                valueLabel: `${money(w.sum)} · ${t("chart.shipments", { count: w.count })}`,
              }))}
            />
          </PanelCard>

          <PanelCard
            id="active-title"
            icon={Truck}
            title={t("active", { count: active.length })}
            meta={t("activeMeta")}
            action={<ArrowLink href="/account/shipments">{t("allShipments")}</ArrowLink>}
          >
            {active.length ? (
              <ul className="grid gap-3 sm:grid-cols-2">
                {active.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={{ pathname: "/account/shipments/[id]", params: { id: s.id } }}
                      className="group flex h-full flex-col gap-3 rounded-card-sm border border-border p-4 transition-colors duration-(--motion-instant) hover:border-border-strong hover:bg-surface-muted/50"
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-card-sm bg-surface-muted text-ink group-hover:bg-surface">
                          <Package aria-hidden="true" className="size-5" />
                        </span>
                        <ShipmentStatus state={s.state} />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold break-all text-ink">{s.trackingNumber}</span>
                        <span className="block truncate text-sm text-muted">
                          {s.fromCity} → {s.toCity} · {s.recipientName}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={Package}
                headingLevel="h3"
                title={t("noActive")}
                action={
                  <Link href="/book" className={buttonVariants()}>
                    {t("bookNew")}
                  </Link>
                }
              />
            )}
          </PanelCard>
        </div>

        <div className="grid min-w-0 content-start gap-4 md:grid-cols-2 xl:col-span-4 xl:grid-cols-1">
          {featured ? (
            <ShipmentTracker id="tracker-title" shipment={featured} detailPath="/account/shipments/[id]" />
          ) : null}

          <PanelCard
            id="attention-title"
            icon={Bell}
            title={t("attention.title")}
            meta={t("attention.count", { count: attention.length })}
          >
            {attention.length ? (
              <ul className="space-y-2">
                {attention.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      className="group flex min-h-16 items-center gap-3 rounded-card-sm border border-border px-3 py-2.5 transition-colors duration-(--motion-instant) hover:bg-surface-muted"
                    >
                      <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-card-sm bg-tint text-brand-strong">
                        <item.icon aria-hidden="true" className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-ink">{item.title}</span>
                        <span className="block truncate text-sm text-muted">{item.text}</span>
                      </span>
                      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="flex items-center gap-2 text-muted">
                <CircleCheck aria-hidden="true" className="size-5 text-success" />
                {t("attention.empty")}
              </p>
            )}
          </PanelCard>
        </div>
      </div>

      <PanelCard
        id="recent-title"
        icon={Package}
        title={t("recent")}
        action={<ArrowLink href="/account/shipments">{t("allShipments")}</ArrowLink>}
        className="mt-4"
      >
        <ShipmentList shipments={shipments.slice(0, 6)} flush />
      </PanelCard>
    </PageTransition>
  );
}
