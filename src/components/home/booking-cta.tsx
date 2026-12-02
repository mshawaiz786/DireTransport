"use client";

import type { MouseEvent, ReactNode } from "react";
import { BOOKING_WIDGET_ID } from "@/components/booking/booking-anchor";

/**
 * "Get your price": a plain in-page link (works without JS), enhanced to scroll to the booking card
 * (smoothly unless reduced motion) and move keyboard focus to its "From" field.
 */
export function BookingCta({ className, children }: { className?: string; children: ReactNode }) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const widget = document.getElementById(BOOKING_WIDGET_ID);
    if (!widget) return;
    event.preventDefault();
    const visible = (el: HTMLElement) => el.offsetParent !== null;
    // "From" is the first visible postcode field (domestic and cross-border layouts), else the first control.
    const field =
      [...widget.querySelectorAll<HTMLElement>('input[autocomplete="postal-code"]')].find(visible) ??
      [...widget.querySelectorAll<HTMLElement>("select, input, button")].find(visible);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    widget.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    field?.focus({ preventScroll: true });
  };

  return (
    <a href={`#${BOOKING_WIDGET_ID}`} onClick={onClick} className={className}>
      {children}
    </a>
  );
}
