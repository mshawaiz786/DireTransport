"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type CarouselProps = {
  /** Accessible name of the carousel region. */
  label: string;
  previousLabel: string;
  nextLabel: string;
  children: ReactNode;
  /** Width classes for each slide, e.g. "basis-[85%] sm:basis-[48%] lg:basis-[31%]". */
  slideClassName?: string;
  /** Let the track run off the right edge of the screen (inside a centered container), like reference 1. */
  bleedRight?: boolean;
  className?: string;
};

/**
 * Horizontal scroll-snap carousel (DESIGN_GUIDELINES §10.7).
 * - Native scrolling (touch, trackpad, Shift+wheel) plus visible Previous/Next buttons:
 *   never swipe-only (WCAG 2.5.7).
 * - Slides that contain links stay in the Tab order and scroll into view on focus.
 * - No autoplay.
 */
export function Carousel({
  label,
  previousLabel,
  nextLabel,
  children,
  slideClassName,
  bleedRight = false,
  className,
}: CarouselProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    // scrollLeft is negative in RTL; use absolute values.
    const pos = Math.abs(el.scrollLeft);
    setCanPrev(pos > 4);
    setCanNext(pos < max - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [update]);

  const scrollByPage = (direction: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const slide = el.querySelector("li");
    const step = slide
      ? slide.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || "0")
      : el.clientWidth;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * step, behavior: reduce ? "auto" : "smooth" });
  };

  const buttonClass =
    "inline-flex size-11 items-center justify-center rounded-pill border border-border-strong bg-surface text-ink transition-colors duration-(--motion-instant) hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <section aria-label={label} aria-roledescription="carousel" className={className}>
      <ul
        ref={trackRef}
        className={cn(
          "-mx-(--gutter) flex snap-x snap-mandatory scroll-px-(--gutter) [scrollbar-width:none] gap-4 overflow-x-auto overscroll-x-contain px-(--gutter) pb-2 sm:gap-6 lg:mx-0 lg:scroll-px-0 lg:px-0 [&::-webkit-scrollbar]:hidden",
          // Container content width W: margin-right W/2 - 50vw reaches the viewport edge.
          bleedRight && "lg:mr-[calc(50%-50vw)] lg:pr-(--gutter)",
        )}
      >
        {Children.map(children, (child) => (
          <li className={cn("min-w-0 shrink-0 snap-start", slideClassName)}>{child}</li>
        ))}
      </ul>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={() => scrollByPage(-1)} disabled={!canPrev} className={buttonClass}>
          <ChevronLeft aria-hidden="true" className="size-5" />
          <span className="sr-only">{previousLabel}</span>
        </button>
        <button type="button" onClick={() => scrollByPage(1)} disabled={!canNext} className={buttonClass}>
          <ChevronRight aria-hidden="true" className="size-5" />
          <span className="sr-only">{nextLabel}</span>
        </button>
      </div>
    </section>
  );
}
