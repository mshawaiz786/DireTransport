import { ExternalLink, LogOut, ShieldCheck, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { Alert } from "@/components/feedback/alert";
import {
  AppShell,
  AppShellSkeleton,
  ShellIdentity,
  ShellSearch,
  shellSideLinkClass,
} from "@/components/layout/app-shell";
import { DisclosureMenu, menuItemClassName } from "@/components/ui/disclosure-menu";
import { getPathname, Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getOrders } from "@/lib/api/admin";

/** The admin panel is never indexed (PROJECT_BRIEF §11). */
export const metadata: Metadata = { robots: { index: false, follow: false } };

/**
 * Admin panel (PROJECT_BRIEF §7, PAGES.md §5) in the shared AppShell (DESIGN_GUIDELINES §10.16).
 * Role-based access and audit logging are enforced by the backend.
 */
export default function AdminLayout({ children }: LayoutProps<"/[locale]">) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function ShellFallback() {
  const t = await getTranslations("Feedback");
  return <AppShellSkeleton label={t("loadingPage")} />;
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  const [t, locale, orders] = await Promise.all([getTranslations("Admin"), getLocale(), getOrders()]);
  const issues = orders.filter((o) => o.state === "exception").length;

  return (
    <AppShell
      identity={
        <ShellIdentity
          badge={<ShieldCheck aria-hidden="true" />}
          title={t("panelTitle")}
          subtitle={t("panelSubtitle")}
        />
      }
      sidebarNav={<AdminNav variant="sidebar" issues={issues} />}
      barNav={<AdminNav variant="bar" issues={issues} />}
      sidebarFooter={
        <>
          <Link href="/" className={shellSideLinkClass}>
            <ExternalLink aria-hidden="true" />
            {t("viewSite")}
          </Link>
          <Link href="/login" className={shellSideLinkClass}>
            <LogOut aria-hidden="true" />
            {t("logout")}
          </Link>
        </>
      }
      search={
        <ShellSearch
          id="admin-search"
          action={getPathname({ href: "/admin/orders", locale: locale as AppLocale })}
          label={t("search.label")}
          placeholder={t("search.placeholder")}
        />
      }
      menu={
        <DisclosureMenu
          align="end"
          ariaLabel={t("staffMenu")}
          label={
            <span
              aria-hidden="true"
              className="inline-flex size-9 items-center justify-center rounded-pill bg-tint text-ink"
            >
              <UserRound className="size-4.5" />
            </span>
          }
          triggerClassName="min-h-11 gap-1 rounded-pill pr-2 pl-1 text-ink hover:bg-surface-muted"
          panelClassName="min-w-56"
        >
          <ul>
            <li>
              <Link href="/" className={menuItemClassName}>
                <ExternalLink aria-hidden="true" className="mr-2 size-4" />
                {t("viewSite")}
              </Link>
            </li>
            <li>
              <Link href="/login" className={menuItemClassName}>
                <LogOut aria-hidden="true" className="mr-2 size-4" />
                {t("logout")}
              </Link>
            </li>
          </ul>
        </DisclosureMenu>
      }
      banner={<Alert tone="warning" live={false} className="mb-8" title={t("demoBanner")} />}
    >
      {children}
    </AppShell>
  );
}
