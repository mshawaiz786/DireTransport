"use client";

import { useLocale } from "next-intl";
import { useParams } from "next/navigation";
import { Link, usePathname } from "@/i18n/navigation";
import { localeNames, routing } from "@/i18n/routing";
import { cn } from "@/lib/utils/cn";

type LanguageLinksProps = {
  className?: string;
  itemClassName?: string;
};

/**
 * One link per language to the SAME page in that language. Each language is
 * written in its own name, never as a flag (PROJECT_BRIEF §8). Plain links:
 * crawlable, and they work before JavaScript loads.
 */
export function LanguageLinks({ className, itemClassName }: LanguageLinksProps) {
  const current = useLocale();
  const pathname = usePathname();
  const params = useParams();

  return (
    <ul className={className}>
      {routing.locales.map((locale) => (
        <li key={locale}>
          <Link
            // Same internal route with the current dynamic params, in another locale.
            href={{ pathname, params } as never}
            locale={locale}
            lang={locale}
            hrefLang={locale}
            aria-current={locale === current ? "true" : undefined}
            className={cn(itemClassName)}
          >
            {localeNames[locale]}
          </Link>
        </li>
      ))}
    </ul>
  );
}
