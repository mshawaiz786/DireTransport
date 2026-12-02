/**
 * Site-wide configuration.
 *
 * NEVER invent business facts (PROJECT_BRIEF §0). Anything unknown stays a
 * "[CLIENT: …]" / "[TBD: …]" placeholder and is listed in docs/OPEN_QUESTIONS.md.
 * The placeholder check (npm run check:placeholders) fails production builds
 * while any placeholder remains.
 *
 * Once the backend exists, most of this moves to the admin settings API.
 */
export const siteConfig = {
  name: "Dire Transport",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  company: {
    legalName: "[CLIENT: legal company name]",
    address: "[CLIENT: company address]",
    phone: "[TBD: phone number]",
    email: "[TBD: contact email]",
    vatId: "[CLIENT: VAT ID]",
  },

  /** Admin-controlled switches (PROJECT_BRIEF §6.5, §12). All OFF by default. */
  features: {
    /** Business customers (Open Question 2). Shows the Business page link in navigation. Provisionally on (brief §14.2 lists it in the menu). */
    business: true,
    /** App Store / Google Play badges. Hidden entirely when off or when a URL is empty. Never "coming soon". */
    appPromotion: false,
    /** Testimonials. Only with a verified review provider. */
    reviews: false,
    /** Stat blocks. Only with numbers computed from real platform data. */
    stats: false,
  },

  appStores: {
    appStoreUrl: "",
    googlePlayUrl: "",
  },
} as const;

export type SiteConfig = typeof siteConfig;
