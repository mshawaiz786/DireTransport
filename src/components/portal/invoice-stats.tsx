import { CircleCheck, Euro, Receipt, ReceiptText } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import type { Invoice } from "@/lib/api/account";
import { monthSplit, trend, weeklyBuckets } from "@/lib/dashboard/metrics";
import { toStatTrend } from "@/lib/dashboard/stat-trend";
import { StatGrid } from "./stat-grid";
/** Invoice KPIs, shared by the portal and admin invoice tabs. */
export async function InvoiceStats({ invoices }: { invoices: Invoice[] }) {
  const [tStats, format] = await Promise.all([getTranslations("TabStats"), getFormatter()]);
  const money = (minor: number) => format.number(minor / 100, { style: "currency", currency: "EUR" });
  const sum = (list: typeof invoices) => list.reduce((s, i) => s + i.totalMinor, 0);
  const dated = invoices.map((i) => ({ ...i, createdAt: i.issuedAt }));
  const { current, previous } = monthSplit(dated);
  const open = invoices.filter((i) => i.status === "open");
  const paid = invoices.filter((i) => i.status === "paid");
  return (
    <StatGrid
      items={[
        {
          key: "month",
          icon: Euro,
          label: tStats("invoices.month"),
          value: money(sum(current)),
          trend: toStatTrend(format, trend(sum(current), sum(previous)), "percent", tStats("vsLastMonth")),
          series: weeklyBuckets(dated, 8, (i) => i.totalMinor).map((w) => w.sum),
        },
        {
          key: "open",
          icon: Receipt,
          label: tStats("invoices.open"),
          value: money(sum(open)),
          sub: tStats("invoices.openSub", { count: open.length }),
        },
        {
          key: "paid",
          icon: CircleCheck,
          label: tStats("invoices.paid"),
          value: format.number(paid.length),
          sub: tStats("invoices.paidSub", { amount: money(sum(paid)) }),
        },
        {
          key: "average",
          icon: ReceiptText,
          label: tStats("invoices.average"),
          value: money(invoices.length ? Math.round(sum(invoices) / invoices.length) : 0),
          sub: tStats("invoices.averageSub", { count: invoices.length }),
        },
      ]}
    />
  );
}
