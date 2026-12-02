import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { DangerActions, OrderStatusForm } from "@/components/admin/admin-client";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { ShipmentStatus } from "@/components/shipments/shipment-status";
import { Link } from "@/i18n/navigation";
import { getOrders } from "@/lib/api/admin";
import { TRACKING_STATES } from "@/lib/api/tracking";
import { Flag } from "@/components/ui/flag";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/orders/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: id };
}

export default async function AdminOrderPage({ params }: PageProps<"/[locale]/admin/orders/[id]">) {
  const { id } = await params;
  const [orders, t, tStates, format, locale] = await Promise.all([
    getOrders(),
    getTranslations("Admin.order"),
    getTranslations("Tracking.states"),
    getFormatter(),
    getLocale(),
  ]);
  const order = orders.find((o) => o.id === id);
  if (!order) notFound();
  const country = new Intl.DisplayNames([locale], { type: "region" });
  const rows: [string, React.ReactNode][] = [
    [
      t("customer"),
      <Link
        key="c"
        href={{ pathname: "/admin/customers/[id]", params: { id: order.customerId } }}
        className="font-semibold text-brand-strong underline-offset-4 hover:underline"
      >
        {order.customerName}
      </Link>,
    ],
    [
      t("route"),
      <span key="route" className="inline-flex flex-wrap items-center gap-1.5">
        <Flag code={order.fromCountry} />
        {order.fromCity}, {country.of(order.fromCountry)} → <Flag code={order.toCountry} />
        {order.toCity}, {country.of(order.toCountry)}
      </span>,
    ],
    [t("recipient"), order.recipientName],
    [t("booked"), format.dateTime(new Date(order.createdAt), { dateStyle: "long" })],
    [t("total"), format.number(order.totalMinor / 100, { style: "currency", currency: "EUR" })],
  ];
  return (
    <PageTransition>
      <Link
        href="/admin/orders"
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t("back")}
      </Link>
      <PageHeader
        title={<span className="break-all">{order.trackingNumber}</span>}
        actions={<ShipmentStatus state={order.state} />}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <section aria-labelledby="order-overview" className="rounded-card border border-border bg-surface p-5 sm:p-6">
          <h2 id="order-overview" className="text-h3">
            {t("overview")}
          </h2>
          <dl className="mt-4 divide-y divide-border">
            {rows.map(([label, value]) => (
              <div key={label} className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4">
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="text-ink sm:col-span-2">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section
          aria-labelledby="order-status-title"
          className="rounded-card border border-border bg-surface p-5 sm:p-6"
        >
          <h2 id="order-status-title" className="mb-4 text-h3">
            {t("updateStatus")}
          </h2>
          <OrderStatusForm
            current={order.state}
            states={[...TRACKING_STATES, "exception" as const].map((s) => ({ value: s, label: tStates(s) }))}
          />
        </section>
      </div>
      <section aria-labelledby="order-danger" className="mt-6 rounded-card border border-border bg-surface p-5 sm:p-6">
        <h2 id="order-danger" className="mb-4 text-h3">
          {t("actions")}
        </h2>
        <DangerActions
          actions={[
            { id: "cancel", label: t("cancel"), title: t("cancelTitle"), text: t("cancelText"), done: t("cancelled") },
            { id: "refund", label: t("refund"), title: t("refundTitle"), text: t("refundText"), done: t("refunded") },
          ]}
        />
      </section>
    </PageTransition>
  );
}
