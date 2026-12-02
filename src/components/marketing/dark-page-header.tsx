import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";

/**
 * The one page header for every page without a hero picture (DESIGN_GUIDELINES §12): a rounded
 * dark panel inside the page gutters (`bg-dark` → `dark-raised` gradient, soft brand glow, orange
 * arrow pattern fading in from the right), on the dot matrix fading out from the top.
 * The breadcrumb sits above the panel on the page background. Used by PageHero (text-only),
 * legal pages, blog, FAQ. Reveal-free so legal pages stay motion-free.
 */
export function DarkPageHeader({
  eyebrow,
  breadcrumb,
  title,
  intro,
  actions,
  children,
}: {
  eyebrow?: string;
  /** A `<Breadcrumb>`, shown above the panel. */
  breadcrumb?: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
  /** Extra lines under the intro (e.g. last-updated date, notices). */
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-x-clip pt-6 pb-6 sm:pt-8 sm:pb-8 lg:pt-10 lg:pb-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem] pattern-dots [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent_75%)]"
      />
      <Container>
        {breadcrumb}
        <div className="relative isolate overflow-hidden rounded-panel bg-dark bg-linear-to-br from-dark via-dark to-dark-raised px-6 py-10 text-on-dark shadow-floating sm:px-10 sm:py-12 lg:px-14 lg:py-14 dark:border dark:border-dark-border">
          {/* Glow and pattern on the right only, faded away from the text (Brand Book p.17). */}
          <div aria-hidden="true" className="absolute -top-32 -right-24 -z-10 size-[26rem] opacity-35 glow-brand" />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 -z-10 hidden w-1/2 pattern-arrows-dark [mask-image:linear-gradient(to_left,black,transparent)] md:block"
          />
          <div className="max-w-3xl min-w-0">
            {eyebrow ? <Eyebrow tone="onDark">{eyebrow}</Eyebrow> : null}
            <h1 className={eyebrow ? "mt-4 text-h1 text-on-dark" : "text-h1 text-on-dark"}>{title}</h1>
            {intro ? <div className="mt-4 max-w-prose text-body-lg text-on-dark-muted">{intro}</div> : null}
            {children}
            {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
