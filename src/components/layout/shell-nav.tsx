import type { LucideIcon } from "lucide-react";
import { NavLink } from "@/components/layout/nav-link";
import type { StaticPathname } from "@/i18n/routing";
import { cn } from "@/lib/utils/cn";

export type ShellNavItem = {
  key: string;
  label: string;
  href: StaticPathname;
  icon: LucideIcon;
  exact?: boolean;
  /** Count badge (hidden when 0) and its screen-reader phrase, e.g. "4 active". */
  count?: number;
  countLabel?: string;
};
export type ShellNavGroup = { key: string; label: string; items: ShellNavItem[] };

/**
 * App-shell navigation (DESIGN_GUIDELINES §10.16).
 * - sidebar (≥1024px): grouped list with section labels (plain text, not headings: the page h1 comes first) and count badges.
 * - bar (<1024px): horizontally scrollable pills; links stay in the Tab order.
 */
export function ShellNav({
  label,
  groups,
  variant,
}: {
  label: string;
  groups: ShellNavGroup[];
  variant: "sidebar" | "bar";
}) {
  const link = ({ label: text, href, icon: Icon, exact, count = 0, countLabel }: ShellNavItem) => (
    <NavLink
      href={href}
      exact={exact}
      className={cn(
        "group relative flex min-h-11 items-center gap-3 font-medium text-text transition-colors duration-(--motion-instant) not-aria-[current=page]:hover:bg-surface-muted not-aria-[current=page]:hover:text-ink",
        "aria-[current=page]:bg-active-dark aria-[current=page]:font-semibold aria-[current=page]:text-on-dark",
        variant === "sidebar"
          ? "rounded-card-sm px-3 text-body"
          : "rounded-pill border border-border bg-surface px-4 text-sm whitespace-nowrap aria-[current=page]:border-transparent",
      )}
    >
      <Icon
        aria-hidden="true"
        className={cn("size-5 shrink-0 text-muted group-hover:text-ink group-aria-[current=page]:text-brand!")}
      />
      <span className="min-w-0 flex-1 truncate">{text}</span>
      {count > 0 ? (
        <>
          <span
            aria-hidden="true"
            className="inline-flex h-6 min-w-6 items-center justify-center rounded-pill bg-ink px-1.5 text-xs font-semibold text-surface tabular-nums group-aria-[current=page]:bg-brand group-aria-[current=page]:text-on-brand"
          >
            {count}
          </span>
          {countLabel ? <span className="sr-only"> ({countLabel})</span> : null}
        </>
      ) : null}
    </NavLink>
  );

  if (variant === "bar") {
    return (
      <nav aria-label={label}>
        <ul className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6 [&::-webkit-scrollbar]:hidden">
          {groups
            .flatMap((g) => g.items)
            .map((item) => (
              <li key={item.key} className="shrink-0">
                {link(item)}
              </li>
            ))}
        </ul>
      </nav>
    );
  }

  return (
    <nav aria-label={label} className="space-y-6">
      {groups.map((group) => (
        <div key={group.key}>
          <p id={`shell-nav-${group.key}`} className="px-3 text-sm font-medium tracking-wider text-muted/90 uppercase">
            {group.label}
          </p>
          <ul aria-labelledby={`shell-nav-${group.key}`} className="mt-2 flex flex-col gap-1">
            {group.items.map((item) => (
              <li key={item.key}>{link(item)}</li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
