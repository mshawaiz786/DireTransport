import { RotateCcw } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { ShipmentStatus } from "@/components/shipments/shipment-status";
import { Link } from "@/i18n/navigation";
import type { ShipmentSummary } from "@/lib/api/account";
import { Flag } from "@/components/ui/flag";

/** "Book again" pre-fills step 1 with the same route, weight and service (PROJECT_BRIEF §6.1). */
export function bookAgainHref(s: ShipmentSummary) {
  return {
    pathname: "/book" as const,
    query: { from: s.fromCountry, to: s.toCountry, weight: s.weightCategoryId, service: s.serviceLevel },
  };
}

/**
 * Shipment list: a real <table> from md (sortable later), stacked cards on phones
 * (DESIGN_GUIDELINES §10.16). Same data, same links.
 */
export async function ShipmentList({
  shipments,
  detailPath = "/account/shipments/[id]",
  showBookAgain = true,
  flush = false,
}: {
  /** Admin orders carry `customerName`: a Customer column is added when present. */
  shipments: (ShipmentSummary & { customerName?: string })[];
  /** Portal or admin detail route. */
  detailPath?: "/account/shipments/[id]" | "/admin/orders/[id]";
  showBookAgain?: boolean;
  /** Inside a PanelCard: no own border, table runs edge to edge of the card. */
  flush?: boolean;
}) {
  const [t, tService, format, locale] = await Promise.all([
    getTranslations("Portal.shipments"),
    getTranslations("BookingWidget.services"),
    getFormatter(),
    getLocale(),
  ]);
  const showCustomer = shipments.some((s) => s.customerName);
  const country = new Intl.DisplayNames([locale], { type: "region" });
  const money = (minor: number) => format.number(minor / 100, { style: "currency", currency: "EUR" });
  const date = (iso: string) => format.dateTime(new Date(iso), { dateStyle: "medium" });

  return (
    <>
      {/* Table from xl (enough room beside the sidebar); cards below. The wrapper is a positioned,
          keyboard-scrollable region as a safety net for long translations. */}
      <div
        role="region"
        aria-label={t("tableCaption")}
        tabIndex={0}
        className={
          flush
            ? "relative -mx-5 -mb-5 hidden overflow-x-auto sm:-mx-6 sm:-mb-6 xl:block"
            : "relative hidden overflow-x-auto rounded-card border border-border bg-surface xl:block"
        }
      >
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{t("tableCaption")}</caption>
          <thead className={`${flush ? "border-y" : "border-b"} border-border bg-surface text-sm text-muted`}>
            <tr className="[&>th:first-child]:pl-5 sm:[&>th:first-child]:pl-6 [&>th:last-child]:pr-5 sm:[&>th:last-child]:pr-6">
              <th scope="col" className="px-4 py-3 font-medium">
                {t("columns.number")}
              </th>
              {showCustomer ? (
                <th scope="col" className="px-4 py-3 font-medium">
                  {t("columns.customer")}
                </th>
              ) : null}
              <th scope="col" className="px-4 py-3 font-medium">
                {t("columns.route")}
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                {t("columns.service")}
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                {t("columns.date")}
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                {t("columns.status")}
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium">
                {t("columns.total")}
              </th>
              <th scope="col" className="px-4 py-3">
                <span className="sr-only">{t("columns.actions")}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shipments.map((s) => (
              <tr
                key={s.id}
                className="transition-colors hover:bg-surface-muted/60 [&>td:first-child]:pl-5 sm:[&>td:first-child]:pl-6 [&>td:last-child]:pr-5 sm:[&>td:last-child]:pr-6"
              >
                <td className="px-4 py-3.5">
                  <Link
                    href={{ pathname: detailPath, params: { id: s.id } }}
                    className="font-semibold text-ink underline-offset-4 hover:text-brand-strong hover:underline"
                  >
                    {s.trackingNumber}
                  </Link>
                </td>
                {showCustomer ? <td className="px-4 py-3.5 font-medium text-ink">{s.customerName}</td> : null}
                <td className="px-4 py-3.5 text-text">
                  <span className="inline-flex flex-wrap items-center gap-1.5">
                    <Flag code={s.fromCountry} />
                    {s.fromCity} → <Flag code={s.toCountry} />
                    {s.toCity}
                  </span>
                  <span className="block text-muted">
                    {country.of(s.toCountry)} · {s.recipientName}
                  </span>
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-text">{tService(s.serviceLevel)}</td>
                <td className="px-4 py-3.5 whitespace-nowrap text-text">{date(s.createdAt)}</td>
                <td className="px-4 py-3.5">
                  <ShipmentStatus state={s.state} />
                </td>
                <td className="px-4 py-3.5 text-right text-ink tabular-nums">{money(s.totalMinor)}</td>
                <td className="px-4 py-3.5 text-right">
                  {showBookAgain ? (
                    <Link
                      href={bookAgainHref(s)}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-pill px-3 font-semibold whitespace-nowrap text-ink hover:bg-surface-muted"
                    >
                      <RotateCcw aria-hidden="true" className="size-4" />
                      {t("bookAgain")}
                      <span className="sr-only">: {s.trackingNumber}</span>
                    </Link>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 xl:hidden">
        {shipments.map((s) => (
          <li key={s.id} className="rounded-card-sm border border-border bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <Link
                href={{ pathname: detailPath, params: { id: s.id } }}
                className="font-semibold break-all text-ink underline-offset-4 hover:text-brand-strong hover:underline"
              >
                {s.trackingNumber}
              </Link>
              <ShipmentStatus state={s.state} />
            </div>
            <p className="mt-2 flex flex-wrap items-center gap-1.5 text-text">
              <Flag code={s.fromCountry} />
              {s.fromCity} → <Flag code={s.toCountry} />
              {s.toCity}
            </p>
            {s.customerName ? <p className="text-sm text-muted">{s.customerName}</p> : null}
            <p className="text-sm text-muted">
              {date(s.createdAt)} · {money(s.totalMinor)}
            </p>
            {showBookAgain ? (
              <Link
                href={bookAgainHref(s)}
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                {t("bookAgain")}
                <span className="sr-only">: {s.trackingNumber}</span>
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}
