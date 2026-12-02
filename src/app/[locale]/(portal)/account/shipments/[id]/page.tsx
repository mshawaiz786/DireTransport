import { ArrowLeft, LifeBuoy, RotateCcw } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { bookAgainHref } from "@/components/portal/shipment-list";
import { ShipmentStatus } from "@/components/shipments/shipment-status";
import { buttonVariants } from "@/components/ui/button";
import { DocumentActions } from "@/components/ui/document-actions";
import { Link } from "@/i18n/navigation";
import { getShipment } from "@/lib/api/account";
import { Flag } from "@/components/ui/flag";

export async function generateMetadata({ params }: PageProps<"/[locale]/account/shipments/[id]">): Promise<Metadata> {
  const { id } = await params;
  const shipment = await getShipment(id);
  return { title: shipment?.trackingNumber ?? "–", robots: { index: false, follow: false } };
}

/** Shipment detail (PAGES.md §4): status, route, parcel, documents, actions. Timeline lives on /tracking. */
export default async function ShipmentDetailPage({ params }: PageProps<"/[locale]/account/shipments/[id]">) {
  const { id } = await params;
  const [shipment, t, format, locale] = await Promise.all([
    getShipment(id),
    getTranslations("Portal.detail"),
    getFormatter(),
    getLocale(),
  ]);
  if (!shipment) notFound();
  const country = new Intl.DisplayNames([locale], { type: "region" });
  const [tService, tDocs] = await Promise.all([
    getTranslations("BookingFlow.quote.services"),
    getTranslations("Common.documents"),
  ]);

  const rows: [string, React.ReactNode][] = [
    [
      t("route"),
      <span key="route" className="inline-flex flex-wrap items-center gap-1.5">
        <Flag code={shipment.fromCountry} />
        {shipment.fromCity}, {country.of(shipment.fromCountry)} → <Flag code={shipment.toCountry} />
        {shipment.toCity}, {country.of(shipment.toCountry)}
      </span>,
    ],
    [t("recipient"), shipment.recipientName],
    [t("booked"), format.dateTime(new Date(shipment.createdAt), { dateStyle: "long" })],
    [t("service"), tService(`${shipment.serviceLevel}.title`)],
    [t("total"), format.number(shipment.totalMinor / 100, { style: "currency", currency: "EUR" })],
  ];

  return (
    <PageTransition>
      <Link
        href="/account/shipments"
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        {t("back")}
      </Link>
      <PageHeader
        title={<span className="break-all">{shipment.trackingNumber}</span>}
        actions={<ShipmentStatus state={shipment.state} />}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <section
          aria-labelledby="detail-overview"
          className="rounded-card border border-border bg-surface p-5 sm:p-6 lg:col-span-2"
        >
          <h2 id="detail-overview" className="text-h3">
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
          <Link
            href={{ pathname: "/tracking", query: { numbers: shipment.trackingNumber } }}
            className={buttonVariants({ variant: "secondary", className: "mt-4" })}
          >
            {t("fullTracking")}
          </Link>
        </section>
        <aside className="space-y-4">
          <section aria-labelledby="detail-docs" className="rounded-card border border-border bg-surface p-5">
            <h2 id="detail-docs" className="font-semibold text-ink">
              {t("documents")}
            </h2>
            <div className="mt-3 flex flex-col gap-2">
              <DocumentActions
                kind="label"
                id={shipment.id}
                label={t("label")}
                name={`${tDocs("label")} ${shipment.trackingNumber}`}
                icon="download"
              />
              <DocumentActions
                kind="invoice"
                id={shipment.id}
                label={t("invoice")}
                name={`${tDocs("invoice")} ${shipment.trackingNumber}`}
                icon="file"
              />
              <p className="text-sm text-muted">{t("documentsNote")}</p>
            </div>
          </section>
          <section aria-labelledby="detail-actions" className="rounded-card border border-border bg-surface p-5">
            <h2 id="detail-actions" className="font-semibold text-ink">
              {t("actions")}
            </h2>
            <div className="mt-3 flex flex-col gap-2">
              <Link href={bookAgainHref(shipment)} className={buttonVariants()}>
                <RotateCcw aria-hidden="true" />
                {t("bookAgain")}
              </Link>
              <Link href="/contact" className={buttonVariants({ variant: "ghost" })}>
                <LifeBuoy aria-hidden="true" />
                {t("reportProblem")}
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </PageTransition>
  );
}
