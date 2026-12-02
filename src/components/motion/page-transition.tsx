import { ViewTransition, type ReactNode } from "react";

/**
 * Wrap each page's content (in page.tsx, not in a layout) so navigations
 * crossfade and rise in (DESIGN_GUIDELINES §9.4). CSS lives in globals.css.
 *
 * variant "page": default for all pages.
 * variant "steps": booking flow. Links set transitionTypes={["step-forward"]} or ["step-back"].
 */
export function PageTransition({ children, variant = "page" }: { children: ReactNode; variant?: "page" | "steps" }) {
  if (variant === "steps") {
    const steps = { "step-forward": "step-forward", "step-back": "step-back", default: "none" };
    return (
      <ViewTransition enter={steps} exit={steps} default="none">
        {children}
      </ViewTransition>
    );
  }

  return (
    <ViewTransition enter="page-fade" exit="page-fade" default="none">
      {children}
    </ViewTransition>
  );
}
