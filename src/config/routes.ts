import type { StaticPathname } from "@/i18n/routing";

/**
 * Planned route map (PROJECT_BRIEF §5–§7). Pages are NOT built yet.
 * Sections per page: docs/PAGES.md. Keep both files in sync.
 *
 * When a page is built:
 *  1. Create it under src/app/[locale]/<group>/…
 *  2. Add its pathname (and any localized slugs) to `pathnames` in src/i18n/routing.ts
 *  3. Add it to `sitemapRoutes` below if it is public and indexable
 *
 * Route groups (folders in parentheses do not appear in the URL):
 *  (site)    public marketing pages, shared header + footer
 *  (booking) quote → details → payment → confirmation, focused layout
 *  (auth)    login, magic link, set password
 *  (portal)  customer portal, authenticated
 *  (admin)   admin panel, authenticated + role-based, never indexed
 */
export const plannedRoutes = {
  site: [
    "/",
    "/services",
    "/services/[slug]",
    "/pricing",
    "/tracking",
    "/destinations",
    "/destinations/[country]", // SEO country pages, e.g. "Paket nach Polen"
    "/routes/[route]", // SEO route pages, e.g. germany-france
    "/business",
    "/packing-guide",
    "/prohibited-items",
    "/insurance",
    "/faq",
    "/contact",
    "/about",
    "/blog",
    "/blog/[slug]",
    // Legal (PROJECT_BRIEF §9)
    "/legal-notice", // Impressum
    "/privacy",
    "/terms", // AGB
    "/cancellation-policy", // Widerrufsbelehrung + withdrawal form
    "/accessibility",
    "/cookie-settings",
    "/newsletter/confirm",
    "/newsletter/unsubscribe",
  ],
  booking: ["/book", "/book/details", "/book/payment", "/book/confirmation"],
  auth: ["/login", "/login/check-email", "/login/verify", "/register", "/set-password", "/reset-password"],
  portal: [
    "/account",
    "/account/shipments",
    "/account/shipments/[id]",
    "/account/invoices",
    "/account/addresses",
    "/account/payment-methods",
    "/account/profile",
    "/account/privacy",
    "/account/business", // only if B2B is confirmed
  ],
  admin: [
    "/admin",
    "/admin/orders",
    "/admin/orders/[id]",
    "/admin/customers",
    "/admin/customers/[id]",
    "/admin/pricing",
    "/admin/invoices",
    "/admin/content",
    "/admin/settings",
    "/admin/users",
    "/admin/reports",
    "/admin/audit-log",
  ],
} as const;

/** Public, indexable routes included in sitemap.xml (one entry per locale with hreflang). */
export const sitemapRoutes: StaticPathname[] = [
  "/",
  "/tracking",
  "/services",
  "/pricing",
  "/business",
  "/about",
  "/contact",
  "/faq",
  "/packing-guide",
  "/prohibited-items",
  "/insurance",
  "/destinations",
  "/legal-notice",
  "/privacy",
  "/terms",
  "/cancellation-policy",
  "/accessibility",
  "/cookie-settings",
];
