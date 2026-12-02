import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type HeadingLevel = "h1" | "h2" | "h3";

/**
 * Renderer for the orange phrase in statement headlines, for next-intl rich text:
 *   t.rich("title", { highlight })   with "Europe-wide delivery, <highlight>booked in seconds</highlight>"
 */
export const highlight = (chunks: ReactNode) => <span className="text-brand">{chunks}</span>;

type StatementHeadingProps = {
  as?: HeadingLevel;
  /** "display" for the hero, "h1" for smaller statements. */
  size?: "display" | "h1";
  children: ReactNode;
  className?: string;
};

/**
 * Pattern A (DESIGN_GUIDELINES §4.2): uppercase, heavy, one orange phrase via `highlight`.
 * Copy stays in normal case in messages; uppercase is applied with CSS.
 */
export function StatementHeading({ as: Tag = "h2", size = "display", children, className }: StatementHeadingProps) {
  return (
    <Tag className={cn("tracking-tight uppercase", size === "display" ? "text-display" : "text-h1", className)}>
      {children}
    </Tag>
  );
}

type SectionHeadingProps = {
  as?: HeadingLevel;
  title: ReactNode;
  /** Optional second line in muted color. */
  subtitle?: ReactNode;
  className?: string;
};

/** Pattern B (DESIGN_GUIDELINES §4.2): sentence case, optional muted second line. */
export function SectionHeading({ as: Tag = "h2", title, subtitle, className }: SectionHeadingProps) {
  return (
    <Tag className={cn("text-h2", className)}>
      {title}
      {subtitle ? <span className="block text-muted">{subtitle}</span> : null}
    </Tag>
  );
}
