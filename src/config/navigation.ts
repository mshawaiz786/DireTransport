import type { StaticPathname } from "@/i18n/routing";
import { siteConfig } from "./site";

/**
 * Services shown in navigation and service sections.
 *
 * PROVISIONAL: taken from PROJECT_BRIEF §14.3 ("parcels, documents, express,
 * pallets, business shipping; to be confirmed"). Open Question 4 must confirm
 * the final list. Remove or add entries here only.
 */
export const services = [
  { key: "parcels", slug: "parcels" },
  { key: "documents", slug: "documents" },
  { key: "express", slug: "express" },
  { key: "pallets", slug: "pallets" },
  { key: "businessShipping", slug: "business-shipping" },
] as const;

export type ServiceKey = (typeof services)[number]["key"];

type NavKey = "home" | "tracking" | "business" | "support" | "about";

/** Main navigation, in display order. "Services" is rendered separately as a dropdown after "Home". */
export const mainNav: { key: NavKey; href: StaticPathname }[] = [
  { key: "home", href: "/" },
  { key: "tracking", href: "/tracking" },
  ...(siteConfig.features.business ? [{ key: "business" as const, href: "/business" as const }] : []),
  { key: "support", href: "/contact" },
  { key: "about", href: "/about" },
];

type FooterLinkKey =
  | "pricing"
  | "destinations"
  | "about"
  | "blog"
  | "contact"
  | "business"
  | "tracking"
  | "faq"
  | "packingGuide"
  | "prohibitedItems"
  | "insurance"
  | "legalNotice"
  | "privacy"
  | "terms"
  | "cancellationPolicy"
  | "accessibility"
  | "cookieSettings";

export type FooterLink = { key: FooterLinkKey; href: StaticPathname; namespace?: "Navigation" | "Footer" };

export const footerNav: { key: "companyHeading" | "helpHeading"; links: FooterLink[] }[] = [
  {
    key: "companyHeading",
    links: [
      { key: "about", href: "/about", namespace: "Navigation" },
      ...(siteConfig.features.business
        ? [{ key: "business" as const, href: "/business" as const, namespace: "Navigation" as const }]
        : []),
      { key: "pricing", href: "/pricing" },
      { key: "destinations", href: "/destinations" },
      { key: "blog", href: "/blog" },
      { key: "contact", href: "/contact" },
    ],
  },
  {
    key: "helpHeading",
    links: [
      { key: "tracking", href: "/tracking", namespace: "Navigation" },
      { key: "faq", href: "/faq" },
      { key: "packingGuide", href: "/packing-guide" },
      { key: "prohibitedItems", href: "/prohibited-items" },
      { key: "insurance", href: "/insurance" },
    ],
  },
];

export const legalNav: FooterLink[] = [
  { key: "legalNotice", href: "/legal-notice" },
  { key: "privacy", href: "/privacy" },
  { key: "terms", href: "/terms" },
  { key: "cancellationPolicy", href: "/cancellation-policy" },
  { key: "accessibility", href: "/accessibility" },
  { key: "cookieSettings", href: "/cookie-settings" },
];
