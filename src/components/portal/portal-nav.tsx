import {
  BookUser,
  Building2,
  CreditCard,
  LayoutDashboard,
  Package,
  Receipt,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ShellNav, type ShellNavGroup } from "@/components/layout/shell-nav";
import { siteConfig } from "@/config/site";

export type PortalNavCounts = { active: number; open: number };

/** Customer portal navigation (PAGES.md §4), rendered by the shared ShellNav. */
export async function PortalNav({ variant, counts }: { variant: "sidebar" | "bar"; counts: PortalNavCounts }) {
  const t = await getTranslations("Portal.nav");
  const groups: ShellNavGroup[] = [
    {
      key: "portal-main",
      label: t("groupMain"),
      items: [
        { key: "dashboard", label: t("dashboard"), href: "/account", icon: LayoutDashboard, exact: true },
        {
          key: "shipments",
          label: t("shipments"),
          href: "/account/shipments",
          icon: Package,
          count: counts.active,
          countLabel: t("badgeActive", { count: counts.active }),
        },
        {
          key: "invoices",
          label: t("invoices"),
          href: "/account/invoices",
          icon: Receipt,
          count: counts.open,
          countLabel: t("badgeOpen", { count: counts.open }),
        },
        { key: "payment-methods", label: t("paymentMethods"), href: "/account/payment-methods", icon: CreditCard },
        { key: "addresses", label: t("addresses"), href: "/account/addresses", icon: BookUser },
      ],
    },
    {
      key: "portal-account",
      label: t("groupAccount"),
      items: [
        { key: "profile", label: t("profile"), href: "/account/profile", icon: UserRound },
        { key: "privacy", label: t("privacy"), href: "/account/privacy", icon: ShieldCheck },
        ...(siteConfig.features.business
          ? [{ key: "business", label: t("business"), href: "/account/business" as const, icon: Building2 }]
          : []),
      ],
    },
  ];
  return <ShellNav label={t("label")} groups={groups} variant={variant} />;
}
