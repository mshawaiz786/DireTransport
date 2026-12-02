"use client";

import { Link, usePathname } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";
import { cn } from "@/lib/utils/cn";

/**
 * Switches between the legal pages. Below 1024px a wrapping row of pills; from 1024px a
 * vertical list in the legal sidebar. The current page is marked with aria-current.
 */
export function LegalNav({
  label,
  links,
}: {
  label: string;
  links: readonly { href: StaticPathname; label: string }[];
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="lg:rounded-card lg:border lg:border-border lg:bg-surface lg:p-5">
      <p className="text-sm font-semibold text-ink">{label}</p>
      <ul className="mt-3 flex flex-wrap gap-2 lg:flex-col lg:gap-0.5">
        {links.map((link) => {
          const current = pathname === link.href;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex min-h-10 items-center rounded-pill border px-4 text-sm transition-colors lg:rounded-card-sm lg:border-0 lg:px-3",
                  current
                    ? "border-transparent bg-active-dark font-semibold text-on-dark"
                    : "border-border text-text hover:bg-surface-muted hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
