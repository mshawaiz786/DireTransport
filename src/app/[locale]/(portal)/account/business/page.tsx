import { Euro, Package, Receipt, Users, Zap } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { StatGrid, StatGridSkeleton } from "@/components/portal/stat-grid";
import { siteConfig } from "@/config/site";
import { getInvoices, getShipments } from "@/lib/api/account";
import { monthSplit, trend, weeklyBuckets } from "@/lib/dashboard/metrics";
import { toStatTrend } from "@/lib/dashboard/stat-trend";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Portal.business");
  return { title: t("title"), robots: { index: false, follow: false } };
}

/** Business account settings (PROJECT_BRIEF §6.1). Only if B2B is confirmed (Open Question 2). */
export default async function BusinessPage() {
  if (!siteConfig.features.business) notFound();
  const t = await getTranslations("Portal.business");
  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      <Suspense fallback={<StatGridSkeleton />}>
        <BusinessStats />
      </Suspense>
      <EmptyState icon={Users} title={t("comingWithBackend")} description={t("scope")} />
    </PageTransition>
  );
}

/** KPI row (streams in: shipment records are uncached). */
async function BusinessStats() {
  if (!siteConfig.features.business) notFound();
  const [tStats, format, shipments, invoices] = await Promise.all([
    getTranslations("TabStats"),
    getFormatter(),
    getShipments(),
    getInvoices(),
  ]);
  const { current, previous } = monthSplit(shipments);
  const weeks = weeklyBuckets(shipments, 8, (s) => s.totalMinor);
  const sum = (list: typeof shipments) => list.reduce((s, x) => s + x.totalMinor, 0);
  const open = invoices.filter((i) => i.status === "open");
  const express = shipments.filter((s) => s.serviceLevel === "express").length;
  const money = (minor: number) => format.number(minor / 100, { style: "currency", currency: "EUR" });
  return (
    <StatGrid
      items={[
        {
          key: "month",
          icon: Package,
          label: tStats("business.month"),
          value: format.number(current.length),
          trend: toStatTrend(format, trend(current.length, previous.length), "count", tStats("vsLastMonth")),
          series: weeks.map((w) => w.count),
        },
        {
          key: "spent",
          icon: Euro,
          label: tStats("business.spent"),
          value: money(sum(current)),
          trend: toStatTrend(format, trend(sum(current), sum(previous)), "percent", tStats("vsLastMonth")),
          series: weeks.map((w) => w.sum),
        },
        {
          key: "open",
          icon: Receipt,
          label: tStats("invoices.open"),
          value: money(open.reduce((s, i) => s + i.totalMinor, 0)),
          sub: tStats("invoices.openSub", { count: open.length }),
        },
        {
          key: "express",
          icon: Zap,
          label: tStats("business.express"),
          value: format.number(shipments.length ? express / shipments.length : 0, { style: "percent" }),
          sub: tStats("business.expressSub"),
        },
      ]}
    />
  );
}
