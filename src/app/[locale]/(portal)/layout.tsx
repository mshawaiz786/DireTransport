import { BookOpen, ChevronsUpDown, LogOut, Plus, UserRound } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Alert } from "@/components/feedback/alert";
import {
  AppShell,
  AppShellSkeleton,
  ShellIdentity,
  ShellSearch,
  shellSideLinkClass,
} from "@/components/layout/app-shell";
import { PortalNav } from "@/components/portal/portal-nav";
import { buttonVariants } from "@/components/ui/button";
import { DisclosureMenu, menuItemClassName } from "@/components/ui/disclosure-menu";
import { getPathname, Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getAccount, getInvoices, getShipments } from "@/lib/api/account";
import { signOut } from "@/lib/api/auth-actions";
import { cn } from "@/lib/utils/cn";
import { initials } from "@/lib/utils/initials";

/**
 * Customer portal (PAGES.md §4) in the shared AppShell (DESIGN_GUIDELINES §10.16).
 * Auth guard comes with the backend session (UI only for now).
 */
export default function PortalLayout({ children }: LayoutProps<"/[locale]">) {
  // The portal is per-user and reads the URL (active nav, language links), so the
  // whole shell renders at request time inside one Suspense boundary.
  return (
    <Suspense fallback={<ShellFallback />}>
      <PortalShell>{children}</PortalShell>
    </Suspense>
  );
}

async function ShellFallback() {
  const t = await getTranslations("Feedback");
  return <AppShellSkeleton label={t("loadingPage")} />;
}

async function PortalShell({ children }: { children: React.ReactNode }) {
  const [t, locale, account, shipments, invoices] = await Promise.all([
    getTranslations("Portal"),
    getLocale(),
    getAccount(),
    getShipments(),
    getInvoices(),
  ]);
  const counts = {
    active: shipments.filter((s) => s.state !== "delivered").length,
    open: invoices.filter((i) => i.status === "open").length,
  };

  return (
    <AppShell
      identity={
        <ShellIdentity
          href="/account/profile"
          badge={initials(account.name)}
          title={account.name}
          subtitle={t(account.isBusiness ? "accountType.business" : "accountType.private")}
          trailing={<ChevronsUpDown aria-hidden="true" className="size-4 shrink-0 text-muted" />}
        />
      }
      sidebarNav={<PortalNav variant="sidebar" counts={counts} />}
      barNav={<PortalNav variant="bar" counts={counts} />}
      sidebarFooter={
        <>
          <Link href="/faq" className={shellSideLinkClass}>
            <BookOpen aria-hidden="true" />
            {t("help")}
          </Link>
          <form action={signOut}>
            <input type="hidden" name="locale" value={locale} />
            <button type="submit" className={cn(shellSideLinkClass, "w-full cursor-pointer text-left")}>
              <LogOut aria-hidden="true" />
              {t("logout")}
            </button>
          </form>
        </>
      }
      search={
        <ShellSearch
          id="portal-search"
          action={getPathname({ href: "/account/shipments", locale: locale as AppLocale })}
          label={t("search.label")}
          placeholder={t("search.placeholder")}
        />
      }
      actions={
        <Link href="/book" className={buttonVariants({ size: "sm", className: "h-11 px-3 sm:px-4" })}>
          <Plus aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">{t("bookNew")}</span>
        </Link>
      }
      menu={
        <DisclosureMenu
          align="end"
          ariaLabel={t("accountMenu")}
          label={
            <span
              aria-hidden="true"
              className="inline-flex size-9 items-center justify-center rounded-pill bg-tint text-ink"
            >
              <UserRound className="size-4.5" />
            </span>
          }
          triggerClassName="min-h-11 gap-1 rounded-pill pr-2 pl-1 text-ink hover:bg-surface-muted"
          panelClassName="min-w-60"
        >
          <div className="border-b border-border px-3 pt-1 pb-3">
            <p className="font-semibold text-ink">{account.name}</p>
            <p className="text-sm break-all text-muted">{account.email}</p>
          </div>
          <ul className="pt-1">
            <li>
              <Link href="/account/profile" className={menuItemClassName}>
                {t("nav.profile")}
              </Link>
            </li>
            <li className="lg:hidden">
              <Link href="/faq" className={menuItemClassName}>
                {t("help")}
              </Link>
            </li>
            <li>
              <form action={signOut}>
                <input type="hidden" name="locale" value={locale} />
                <button type="submit" className={cn(menuItemClassName, "cursor-pointer text-left")}>
                  <LogOut aria-hidden="true" className="mr-2 size-4" />
                  {t("logout")}
                </button>
              </form>
            </li>
          </ul>
        </DisclosureMenu>
      }
      banner={account.isDemo ? <Alert tone="warning" live={false} className="mb-8" title={t("demoBanner")} /> : null}
    >
      {children}
    </AppShell>
  );
}
