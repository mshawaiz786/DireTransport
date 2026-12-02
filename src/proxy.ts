import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/**
 * Redirects locale-less URLs (e.g. "/") to the visitor's preferred language
 * from the Accept-Language header, falling back to the default locale.
 */
export default createMiddleware(routing);

export const config = {
  // Skip API routes, Next internals and any file with an extension (assets, robots.txt, sitemap.xml …).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
