import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { DangerActions } from "@/components/admin/admin-client";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { ShipmentList } from "@/components/portal/shipment-list";
import { Link } from "@/i18n/navigation";
import { getCustomers, getOrders } from "@/lib/api/admin";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/customers/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: id };
}

export default async function CustomerPage({ params }: PageProps<"/[locale]/admin/customers/[id]">) {
  const { id } = await params;
  const [customers, orders, t, format] = await Promise.all([
    getCustomers(),
    getOrders(),
    getTranslations("Admin.customers"),
    getFormatter(),
  ]);
  const customer = customers.find((c) => c.id === id);
  if (!customer) notFound();
  const mine = orders.filter((o) => o.customerId === id);
  return (
    <PageTransition>
      <Link
        href="/admin/customers"
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t("back")}
      </Link>
      <PageHeader
        title={customer.name}
        description={`${customer.email} · ${t(`type.${customer.type}`)} · ${t("since", { date: format.dateTime(new Date(customer.createdAt), { dateStyle: "medium" }) })}`}
      />
      <section aria-labelledby="customer-orders">
        <h2 id="customer-orders" className="mb-4 text-h3">
          {t("orders", { count: mine.length })}
        </h2>
        <ShipmentList shipments={mine} detailPath="/admin/orders/[id]" showBookAgain={false} />
      </section>
      <section
        aria-labelledby="customer-actions"
        className="mt-8 rounded-card border border-border bg-surface p-5 sm:p-6"
      >
        <h2 id="customer-actions" className="mb-4 text-h3">
          {t("actions")}
        </h2>
        <DangerActions
          actions={[
            {
              id: "block",
              label: customer.blocked ? t("unblock") : t("block"),
              title: t("blockTitle"),
              text: t("blockText"),
              done: t("blockDone"),
            },
            { id: "export", label: t("export"), title: t("exportTitle"), text: t("exportText"), done: t("exportDone") },
            { id: "delete", label: t("delete"), title: t("deleteTitle"), text: t("deleteText"), done: t("deleteDone") },
          ]}
        />
      </section>
    </PageTransition>
  );
}
