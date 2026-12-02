import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { DangerActions, ExportButtons } from "@/components/admin/admin-client";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { InvoiceStats } from "@/components/portal/invoice-stats";
import { StatusBadge, statusIcons } from "@/components/ui/status-badge";
import { getInvoices } from "@/lib/api/account";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.invoices");
  return { title: t("title") };
}

/** Invoices (PROJECT_BRIEF §15): issued invoices are never edited; corrections via credit notes / cancellations. */
export default async function AdminInvoicesPage() {
  const [t, tPortal, format, invoices] = await Promise.all([
    getTranslations("Admin.invoices"),
    getTranslations("Portal.invoices"),
    getFormatter(),
    getInvoices(),
  ]);
  return (
    <PageTransition>
      <PageHeader
        title={t("title")}
        description={t("intro")}
        actions={
          <ExportButtons
            exports={[
              { id: "invoices-datev", label: "DATEV" },
              { id: "invoices-lexoffice", label: "lexoffice" },
              { id: "invoices-sevdesk", label: "sevDesk" },
            ]}
          />
        }
      />
      <InvoiceStats invoices={invoices} />
      <ul className="divide-y divide-border rounded-card-sm border border-border bg-surface">
        {invoices.slice(0, 12).map((invoice) => (
          <li key={invoice.id} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <p className="font-semibold text-ink tabular-nums">{invoice.number}</p>
              <p className="text-sm text-muted">
                {format.dateTime(new Date(invoice.issuedAt), { dateStyle: "medium" })} ·{" "}
                {format.number(invoice.totalMinor / 100, { style: "currency", currency: "EUR" })} · {invoice.shipmentId}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge
                tone={invoice.status === "paid" ? "success" : "warning"}
                icon={invoice.status === "paid" ? statusIcons.CheckCircle2 : statusIcons.AlertTriangle}
              >
                {tPortal(`status.${invoice.status}`)}
              </StatusBadge>
              <DangerActions
                actions={[
                  {
                    id: "credit",
                    label: t("creditNote"),
                    title: t("creditTitle"),
                    text: t("creditText"),
                    done: t("creditDone"),
                  },
                ]}
              />
            </div>
          </li>
        ))}
      </ul>
    </PageTransition>
  );
}
