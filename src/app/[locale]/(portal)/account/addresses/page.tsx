import { Globe2, MapPin, Truck, Users } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/page-transition";
import { AddressBook } from "@/components/portal/address-book";
import { PageHeader } from "@/components/portal/page-header";
import { StatGrid, StatGridSkeleton } from "@/components/portal/stat-grid";
import { getAddresses, getShipments } from "@/lib/api/account";
import { getBookingOptions } from "@/lib/booking/server-data";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Portal.addresses");
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function AddressesPage() {
  const [t, addresses, options] = await Promise.all([
    getTranslations("Portal.addresses"),
    getAddresses(),
    getBookingOptions(),
  ]);
  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      <Suspense fallback={<StatGridSkeleton />}>
        <AddressStats />
      </Suspense>
      <AddressBook initial={addresses} countries={options.countries} />
    </PageTransition>
  );
}

/** KPI row (streams in: shipment records are uncached). */
async function AddressStats() {
  const [tStats, format, locale, shipments] = await Promise.all([
    getTranslations("TabStats.addresses"),
    getFormatter(),
    getLocale(),
    getShipments(),
  ]);
  // Who and where you ship to, from your shipment history (the saved list below can change in place).
  const distinct = (values: string[]) => new Set(values).size;
  const byCity = shipments.reduce<Record<string, number>>(
    (acc, s) => ({ ...acc, [s.toCity]: (acc[s.toCity] ?? 0) + 1 }),
    {},
  );
  const [topCity, topCount] = Object.entries(byCity).sort((a, b) => b[1] - a[1])[0] ?? ["–", 0];
  const regions = new Intl.DisplayNames([locale], { type: "region" });
  const topCountry = shipments.find((s) => s.toCity === topCity)?.toCountry;
  return (
    <StatGrid
      items={[
        {
          key: "recipients",
          icon: Users,
          label: tStats("recipients"),
          value: format.number(distinct(shipments.map((s) => s.recipientName))),
          sub: tStats("recipientsSub"),
        },
        {
          key: "countries",
          icon: Globe2,
          label: tStats("countries"),
          value: format.number(distinct(shipments.map((s) => s.toCountry))),
          sub: tStats("countriesSub"),
        },
        {
          key: "top",
          icon: MapPin,
          label: tStats("top"),
          value: topCity,
          sub: [topCountry ? regions.of(topCountry) : null, tStats("topSub", { count: topCount })]
            .filter(Boolean)
            .join(" · "),
        },
        {
          key: "origins",
          icon: Truck,
          label: tStats("origins"),
          value: format.number(distinct(shipments.map((s) => s.fromCity))),
          sub: tStats("originsSub"),
        },
      ]}
    />
  );
}
