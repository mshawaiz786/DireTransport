import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { LoadingRegion, Skeleton } from "@/components/feedback/skeleton";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";
import { MAIN_CONTENT_ID } from "@/components/ui/skip-link";
import { SearchShortcut } from "@/components/layout/search-shortcut";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

/** Shell padding: fixed, not --gutter-app (the 200px marketing gutters would squeeze a sidebar layout). */
export const SHELL_X = "px-4 sm:px-6 lg:px-8 xl:px-10";

/** Sidebar footer link (Help, Log out, View website…). */
export const shellSideLinkClass =
  "flex min-h-10 items-center gap-3 rounded-card-sm px-3 font-medium text-text transition-colors duration-(--motion-instant) hover:bg-surface-muted hover:text-ink [&>svg]:size-5 [&>svg]:text-muted";

/** Small card under the logo: who/what this workspace is (portal: account, admin: panel + role). */
export function ShellIdentity({
  badge,
  title,
  subtitle,
  trailing,
  href,
}: {
  badge: ReactNode;
  title: ReactNode;
  subtitle: ReactNode;
  trailing?: ReactNode;
  href?: "/account/profile";
}) {
  const content = (
    <>
      <span
        aria-hidden="true"
        className="inline-flex size-10 shrink-0 items-center justify-center rounded-pill bg-ink text-sm font-semibold text-surface ring-4 ring-surface-muted [&>svg]:size-5"
      >
        {badge}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-ink">{title}</span>
        <span className="block truncate text-sm text-muted">{subtitle}</span>
      </span>
      {trailing}
    </>
  );
  const className = "flex items-center gap-3 rounded-card border border-border bg-surface p-2.5 pr-3";
  return href ? (
    <Link href={href} className={cn(className, "transition-colors duration-(--motion-instant) hover:bg-surface-muted")}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

/** Pill search in the top bar: a GET form to a list page (shareable, works without JS). */
export function ShellSearch({
  id,
  action,
  label,
  placeholder,
}: {
  id: string;
  action: string;
  label: string;
  placeholder: string;
}) {
  return (
    <form role="search" action={action} className="relative hidden max-w-md min-w-0 flex-1 md:block">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 size-4.5 -translate-y-1/2 text-muted"
      />
      <input
        id={id}
        name="q"
        type="search"
        placeholder={placeholder}
        aria-keyshortcuts="Meta+K Control+K"
        className="block min-h-11 w-full rounded-card-sm border border-border-strong bg-surface-muted/60 pr-4 pl-11 text-sm text-ink placeholder:text-muted hover:border-ink focus:bg-surface lg:pr-20"
      />
      <SearchShortcut inputId={id} />
    </form>
  );
}

/**
 * App shell for the customer portal and the admin panel (DESIGN_GUIDELINES §10.16):
 * full-height sidebar (≥1024px) + sticky top bar, grey `canvas` behind white cards.
 * Below 1024px: logo in the top bar and the nav as a scrollable pill bar.
 */
export function AppShell({
  identity,
  sidebarNav,
  barNav,
  sidebarFooter,
  search,
  actions,
  menu,
  banner,
  children,
}: {
  identity: ReactNode;
  sidebarNav: ReactNode;
  barNav: ReactNode;
  sidebarFooter?: ReactNode;
  search?: ReactNode;
  /** Top-bar items before the language/theme switchers (e.g. the primary action). */
  actions?: ReactNode;
  /** Top-bar items after the switchers (e.g. the account menu). */
  menu?: ReactNode;
  banner?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-1 bg-canvas">
      {/* Sidebar (Shippera reference): logo, grouped nav, support links, then who is signed in. */}
      <aside className="sticky top-0 hidden h-dvh w-68 shrink-0 flex-col border-r border-border bg-surface lg:flex">
        <div className="flex h-(--header-height) shrink-0 items-center border-b border-border px-6">
          <Logo />
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-6">{sidebarNav}</div>
        <div className="space-y-3 p-4">
          {sidebarFooter ? <div className="space-y-0.5">{sidebarFooter}</div> : null}
          {identity}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          style={{ viewTransitionName: "site-header" }}
          className={`sticky top-0 z-(--z-sticky) flex h-(--header-height) shrink-0 items-center gap-3 border-b border-border bg-surface/85 backdrop-blur-md ${SHELL_X}`}
        >
          <Logo className="lg:hidden" />
          {search}
          <div className="ml-auto flex items-center gap-2">
            {actions}
            <div className="hidden md:block">
              <LanguageSwitcher />
            </div>
            <ThemeSwitcher className="hidden sm:inline-flex" />
            {menu}
          </div>
        </header>

        <div className={`border-b border-border bg-surface py-3 lg:hidden ${SHELL_X}`}>{barNav}</div>

        <main id={MAIN_CONTENT_ID} tabIndex={-1} className={`min-w-0 flex-1 py-6 outline-none lg:py-8 ${SHELL_X}`}>
          {banner}
          {children}
        </main>
      </div>
    </div>
  );
}

/** Matching loading state for the whole shell. */
export function AppShellSkeleton({ label }: { label: string }) {
  return (
    <LoadingRegion label={label} className="flex flex-1 bg-canvas">
      <div className="hidden w-68 shrink-0 space-y-3 border-r border-border bg-surface p-4 lg:block">
        <Skeleton className="h-11 w-40" />
        <Skeleton className="h-16" />
        {Array.from({ length: 7 }, (_, i) => (
          <Skeleton key={i} className="h-11" />
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="h-(--header-height) border-b border-border bg-surface" />
        <div className={`${SHELL_X} py-8`}>
          <Skeleton className="h-10 w-64" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-36 rounded-card" />
            ))}
          </div>
        </div>
      </div>
    </LoadingRegion>
  );
}
