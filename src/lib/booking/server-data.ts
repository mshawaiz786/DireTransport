import "server-only";
import { getLocale } from "next-intl/server";
import { localizeCountries } from "@/components/home/hero";
import { getQuoteOptions } from "@/lib/api/quote";

/** Shared server data for the booking steps (localized countries, weights, service levels). */
export async function getBookingOptions() {
  const [locale, options] = await Promise.all([getLocale(), getQuoteOptions()]);
  return { ...options, countries: localizeCountries(options.countries, locale) };
}
