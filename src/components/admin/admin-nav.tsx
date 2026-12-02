import {
  BarChart3,
  FileText,
  LayoutDashboard,
  Package,
  Receipt,
  ScrollText,
  Settings,
  Tags,
  UserCog,
  Users,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ShellNav, type ShellNavGroup } from "@/components/layout/shell-nav";

/**
 * Admin navigation (PAGES.md §5), rendered by the shared ShellNav.
 * Role-based filtering comes with the backend session (all items shown in the demo).
 */
export async function AdminNav({ variant, issues }: { variant: "sidebar" | "bar"; issues: number }) {
  const t = await getTranslations("Admin.nav");
  const groups: ShellNavGroup[] = [
    {
      key: "admin-ops",
      label: t("groupOps"),
      items: [
        { key: "dashboard", label: t("dashboard"), href: "/admin", icon: LayoutDashboard, exact: true },
        {
          key: "orders",
          label: t("orders"),
          href: "/admin/orders",
          icon: Package,
          count: issues,
          countLabel: t("badgeIssues", { count: issues }),
        },
        { key: "customers", label: t("customers"), href: "/admin/customers", icon: Users },
        { key: "invoices", label: t("invoices"), href: "/admin/invoices", icon: Receipt },
      ],
    },
    {
      key: "admin-business",
      label: t("groupBusiness"),
      items: [
        { key: "pricing", label: t("pricing"), href: "/admin/pricing", icon: Tags },
        { key: "content", label: t("content"), href: "/admin/content", icon: FileText },
        { key: "reports", label: t("reports"), href: "/admin/reports", icon: BarChart3 },
      ],
    },
    {
      key: "admin-system",
      label: t("groupSystem"),
      items: [
        { key: "users", label: t("users"), href: "/admin/users", icon: UserCog },
        { key: "settings", label: t("settings"), href: "/admin/settings", icon: Settings },
        { key: "audit", label: t("audit"), href: "/admin/audit-log", icon: ScrollText },
      ],
    },
  ];
  return <ShellNav label={t("label")} groups={groups} variant={variant} />;
}
