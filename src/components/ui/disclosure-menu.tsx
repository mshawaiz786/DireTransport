"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

type DisclosureMenuProps = {
  /** Visible trigger content. */
  label: ReactNode;
  /** Accessible name when the visible label alone isn't descriptive (e.g. "EN"). */
  ariaLabel?: string;
  children: ReactNode;
  align?: "start" | "end";
  /** Opens upward (e.g. in the footer). */
  side?: "bottom" | "top";
  triggerClassName?: string;
  panelClassName?: string;
};

/**
 * Button that shows/hides a panel of links (disclosure navigation pattern).
 * Closes on Escape (focus returns to the button), outside click, link click and route change.
 * Used for the Services menu and the language switcher.
 */
export function DisclosureMenu({
  label,
  ariaLabel,
  children,
  align = "start",
  side = "bottom",
  triggerClassName,
  panelClassName,
}: DisclosureMenuProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  // Close on navigation.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
    };
    const root = rootRef.current;
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    root?.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      root?.removeEventListener("focusout", onFocusOut);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={ariaLabel}
        onClick={() => setOpen((value) => !value)}
        className={cn("inline-flex min-h-11 items-center gap-1.5", triggerClassName)}
      >
        {label}
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 transition-transform duration-(--motion-fast) ease-out-soft", open && "rotate-180")}
        />
      </button>
      <div
        id={panelId}
        hidden={!open}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) setOpen(false);
        }}
        className={cn(
          "absolute z-(--z-overlay) min-w-56 rounded-card-sm border border-border bg-surface p-2 text-ink shadow-floating",
          "motion-safe:animate-[menu-in_var(--motion-base)_var(--ease-out-soft)]",
          side === "bottom" ? "top-full mt-2" : "bottom-full mb-2",
          align === "start" ? "left-0" : "right-0",
          panelClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

/** Standard link row inside a DisclosureMenu panel. */
export const menuItemClassName =
  "flex min-h-11 w-full items-center rounded-card-sm px-3 text-body font-medium text-ink transition-colors duration-(--motion-instant) hover:bg-surface-muted aria-[current=page]:text-brand-strong aria-[current=true]:font-semibold aria-[current=true]:text-brand-strong";
