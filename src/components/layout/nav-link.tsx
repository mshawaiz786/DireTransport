"use client";

import type { ComponentProps } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";

/** Link that marks itself aria-current="page" when its route (or a child route) is active. */
export function NavLink({
  href,
  exact = false,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href: StaticPathname; exact?: boolean }) {
  const pathname = usePathname();
  const active = href === "/" || exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return <Link href={href} aria-current={active ? "page" : undefined} {...props} />;
}
