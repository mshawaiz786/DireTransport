"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

type MobileMenuProps = {
  openLabel: string;
  closeLabel: string;
  navLabel: string;
  /** Rendered on the server and passed in, so the menu content ships no extra JS. */
  children: ReactNode;
  className?: string;
};

/**
 * Full-screen mobile menu built on the native <dialog> element:
 * showModal() gives focus trapping, an inert background and Escape-to-close for free.
 */
export function MobileMenu({ openLabel, closeLabel, navLabel, children, className }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  // Close when the route changes (a link inside was followed).
  useEffect(() => {
    dialogRef.current?.close();
  }, [pathname]);

  return (
    <div className={className}>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="inline-flex size-11 items-center justify-center rounded-pill bg-surface-muted text-ink transition-colors duration-(--motion-instant) hover:bg-border"
      >
        <Menu aria-hidden="true" className="size-6" />
        <span className="sr-only">{openLabel}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={navLabel}
        onClick={(event) => {
          // Close when a link is followed (even to the current page).
          if ((event.target as HTMLElement).closest("a")) dialogRef.current?.close();
        }}
        className={cn("mobile-menu m-0 h-dvh max-h-none w-full max-w-none bg-surface p-0 text-ink")}
      >
        <div className="flex min-h-full flex-col">
          <div className="flex h-(--header-height) shrink-0 items-center justify-end px-(--gutter-app)">
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              className="inline-flex size-11 items-center justify-center rounded-pill bg-surface-muted text-ink transition-colors duration-(--motion-instant) hover:bg-border"
            >
              <X aria-hidden="true" className="size-6" />
              <span className="sr-only">{closeLabel}</span>
            </button>
          </div>
          <div className="flex flex-1 flex-col px-4 pb-[max(2rem,env(safe-area-inset-bottom))] xs:px-5 sm:px-6">
            {children}
          </div>
        </div>
      </dialog>
    </div>
  );
}
