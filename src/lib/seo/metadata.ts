import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { siteConfig } from "@/config/site";

/** A typed route: "/pricing" or { pathname: "/services/[slug]", params: { slug } }. */
export type RouteHref = Parameters<typeof getPathname>[0]["href"];

/** Absolute URL for a route in a given locale (respects localized slugs). */
export function absoluteUrl(href: RouteHref, locale: AppLocale) {
  return new URL(getPathname({ href, locale }), siteConfig.url).toString();
}

/** hreflang alternates for every locale + x-default (PROJECT_BRIEF §8, §11.2). */
export function languageAlternates(href: RouteHref) {
  const languages: Record<string, string> = Object.fromEntries(
    routing.locales.map((locale) => [locale, absoluteUrl(href, locale)]),
  );
  languages["x-default"] = absoluteUrl(href, routing.defaultLocale);
  return languages;
}

type PageMetadataInput = {
  locale: AppLocale;
  href: RouteHref;
  title: string;
  description: string;
  /** Exclude from search engines (portal, admin, booking steps). */
  noIndex?: boolean;
};

/**
 * Standard metadata for a page: canonical, hreflang, Open Graph, Twitter.
 * Use it in every page's generateMetadata().
 */
export function buildPageMetadata({ locale, href, title, description, noIndex }: PageMetadataInput): Metadata {
  const url = absoluteUrl(href, locale);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(href) },
    openGraph: { type: "website", url, title, description, siteName: siteConfig.name, locale },
    twitter: { card: "summary_large_image", title, description },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}
