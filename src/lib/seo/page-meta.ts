import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { locale as rootLocale } from "next/root-params";
import { routing, type AppLocale } from "@/i18n/routing";
import { buildPageMetadata, type RouteHref } from "./metadata";

export async function currentLocale(): Promise<AppLocale> {
  const requested = await rootLocale();
  return hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
}

/** Metadata from a `<Namespace>.meta.title/description` pair. */
export async function metaFrom(namespace: string, href: RouteHref): Promise<Metadata> {
  const [locale, t] = await Promise.all([currentLocale(), getTranslations(namespace as never)]);
  const tr = t as unknown as (key: string) => string;
  return buildPageMetadata({ locale, href, title: tr("meta.title"), description: tr("meta.description") });
}
