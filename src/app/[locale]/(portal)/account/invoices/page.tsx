import { Receipt } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/feedback/empty-state";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { InvoiceStats } from "@/components/portal/invoice-stats";
import { DocumentActions } from "@/components/ui/document-actions";
import { StatusBadge, statusIcons } from "@/components/ui/status-badge";
import { getAccount, getInvoices } from "@/lib/api/account";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Portal.invoices");
  return { title: t("title"), robots: { index: false, follow: false } };
}

/** Invoices (PAGES.md §4). PDF for everyone, XML e-invoice (ZUGFeRD/XRechnung) for business accounts. */
export default async function InvoicesPage() {
  const [t, tDocs, format, invoices, account] = await Promise.all([
    getTranslations("Portal.invoices"),
    getTranslations("Common.documents"),
    getFormatter(),
    getInvoices(),
    getAccount(),
  ]);
  const money = (minor: number) => format.number(minor / 100, { style: "currency", currency: "EUR" });

  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      <InvoiceStats invoices={invoices} />
      <p className="mb-4 text-sm text-muted">{t("downloadsNote")}</p>
      {invoices.length ? (
        <ul className="divide-y divide-border rounded-card-sm border border-border bg-surface">
          {invoices.map((invoice) => (
            <li key={invoice.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-semibold text-ink tabular-nums">{invoice.number}</p>
                <p className="text-sm text-muted">
                  {format.dateTime(new Date(invoice.issuedAt), { dateStyle: "medium" })} · {money(invoice.totalMinor)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  tone={invoice.status === "paid" ? "success" : "warning"}
                  icon={invoice.status === "paid" ? statusIcons.CheckCircle2 : statusIcons.AlertTriangle}
                >
                  {t(`status.${invoice.status}`)}
                </StatusBadge>
                <DocumentActions
                  kind="invoice"
                  id={invoice.id}
                  size="sm"
                  label="PDF"
                  srSuffix={invoice.number}
                  name={`${tDocs("invoice")} ${invoice.number}`}
                />
                {account.isBusiness ? (
                  <DocumentActions
                    kind="invoice-xml"
                    id={invoice.id}
                    size="sm"
                    label="XML"
                    srSuffix={invoice.number}
                    name={`${tDocs("invoice")} ${invoice.number}`}
                    icon="code"
                    preview={false}
                  />
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={Receipt} title={t("emptyTitle")} description={t("emptyText")} />
      )}
    </PageTransition>
  );
}
