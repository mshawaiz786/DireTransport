"use client";

import { useEffect, useRef, type ReactNode } from "react";

type InViewProps = {
  children: ReactNode;
  className?: string;
  /** Share of the element that must be visible before it counts as "in view". */
  threshold?: number;
};

/**
 * Sets `data-in-view` once the element scrolls into view (fires once, then stops observing).
 * Pair with CSS that waits for `[data-in-view-trigger][data-in-view]`, e.g. the `route-line` utility.
 * The CSS only waits when scripting is enabled, so content still animates without JS.
 */
export function InView({ children, className, threshold = 0.35 }: InViewProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.dataset.inView = "";
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.dataset.inView = "";
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <div ref={ref} data-in-view-trigger="" className={className}>
      {children}
    </div>
  );
}
