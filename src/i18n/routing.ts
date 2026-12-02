import { defineRouting } from "next-intl/routing";

/**
 * Phase 1 launch languages (PROJECT_BRIEF §8, to be confirmed by the client).
 * Add Phase 2 locales here, then add a matching file in /messages.
 */
export const locales = ["de", "en", "fr", "it", "es", "nl", "pl"] as const;
export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = "de";

/** Each language in its own name. Never use flags (PROJECT_BRIEF §8). */
export const localeNames: Record<AppLocale, string> = {
  de: "Deutsch",
  en: "English",
  fr: "Français",
  it: "Italiano",
  es: "Español",
  nl: "Nederlands",
  pl: "Polski",
};

export const routing = defineRouting({
  locales,
  defaultLocale,
  // Every language gets its own URL prefix: /de/, /en/, /fr/ …
  localePrefix: "always",
  // No locale cookie: the language lives in the URL, and we avoid setting
  // any cookie before consent (TDDDG, PROJECT_BRIEF §9.1). See docs/DECISIONS.md.
  localeCookie: false,
  /**
   * Internal pathnames. Localized slugs (e.g. /de/sendungsverfolgung) can be
   * added per route once the slugs are approved: `"/tracking": { de: "/sendungsverfolgung", … }`.
   * Add every new route here so links stay type-safe.
   */
  pathnames: {
    "/": "/",
    // Public site
    "/services": "/services",
    "/services/[slug]": "/services/[slug]",
    "/pricing": "/pricing",
    "/tracking": "/tracking",
    "/destinations": "/destinations",
    "/destinations/[country]": "/destinations/[country]",
    "/routes/[route]": "/routes/[route]",
    "/business": "/business",
    "/packing-guide": "/packing-guide",
    "/prohibited-items": "/prohibited-items",
    "/insurance": "/insurance",
    "/faq": "/faq",
    "/contact": "/contact",
    "/about": "/about",
    "/blog": "/blog",
    "/blog/[slug]": "/blog/[slug]",
    // Legal
    "/legal-notice": "/legal-notice",
    "/privacy": "/privacy",
    "/terms": "/terms",
    "/cancellation-policy": "/cancellation-policy",
    "/accessibility": "/accessibility",
    "/cookie-settings": "/cookie-settings",
    "/newsletter/confirm": "/newsletter/confirm",
    "/newsletter/unsubscribe": "/newsletter/unsubscribe",
    // Booking, auth, portal
    "/book": "/book",
    "/book/details": "/book/details",
    "/book/payment": "/book/payment",
    "/book/confirmation": "/book/confirmation",
    "/login": "/login",
    "/login/check-email": "/login/check-email",
    "/login/verify": "/login/verify",
    "/set-password": "/set-password",
    "/reset-password": "/reset-password",
    "/register": "/register",
    "/account": "/account",
    "/account/shipments": "/account/shipments",
    "/account/shipments/[id]": "/account/shipments/[id]",
    "/account/invoices": "/account/invoices",
    "/account/addresses": "/account/addresses",
    "/account/payment-methods": "/account/payment-methods",
    "/account/profile": "/account/profile",
    "/account/privacy": "/account/privacy",
    "/account/business": "/account/business",
    // Admin
    "/admin": "/admin",
    "/admin/orders": "/admin/orders",
    "/admin/orders/[id]": "/admin/orders/[id]",
    "/admin/customers": "/admin/customers",
    "/admin/customers/[id]": "/admin/customers/[id]",
    "/admin/pricing": "/admin/pricing",
    "/admin/invoices": "/admin/invoices",
    "/admin/content": "/admin/content",
    "/admin/settings": "/admin/settings",
    "/admin/users": "/admin/users",
    "/admin/reports": "/admin/reports",
    "/admin/audit-log": "/admin/audit-log",
  },
});

export type AppPathname = keyof typeof routing.pathnames;

/** Routes without dynamic segments: usable as a plain string href. */
export type StaticPathname = Exclude<AppPathname, `${string}[${string}]${string}`>;
