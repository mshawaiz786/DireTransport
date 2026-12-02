import type { MetadataRoute } from "next";
import { services } from "@/config/navigation";
import { getDestinations } from "@/lib/api/quote";
import { sitemapRoutes } from "@/config/routes";
import type { RouteHref } from "@/lib/seo/metadata";
import { routing } from "@/i18n/routing";
import { absoluteUrl, languageAlternates } from "@/lib/seo/metadata";

/** One entry per route and locale, each with hreflang alternates (PROJECT_BRIEF §11.2). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const destinations = await getDestinations();
  const hrefs: RouteHref[] = [
    ...sitemapRoutes,
    ...services.map((s) => ({ pathname: "/services/[slug]" as const, params: { slug: s.slug } })),
    ...destinations.map((c) => ({
      pathname: "/destinations/[country]" as const,
      params: { country: c.toLowerCase() },
    })),
    ...destinations
      .filter((c) => c !== "DE")
      .map((c) => ({ pathname: "/routes/[route]" as const, params: { route: `de-${c.toLowerCase()}` } })),
  ];
  return hrefs.flatMap((href) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(href, locale),
      alternates: { languages: languageAlternates(href) },
    })),
  );
}
