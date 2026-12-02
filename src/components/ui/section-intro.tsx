import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Eyebrow, type EyebrowProps } from "./eyebrow";

type SectionIntroProps = {
  eyebrow?: ReactNode;
  eyebrowTone?: EyebrowProps["tone"];
  /** A <SectionHeading> or <StatementHeading>. */
  heading: ReactNode;
  description?: ReactNode;
  /**
   * center: stacked and centered (single-column intros)
   * left: stacked, left-aligned
   * split: heading left, description right from lg (reference 1 "Why us")
   */
  align?: "center" | "left" | "split";
  className?: string;
};

/** Standard section opening: eyebrow → headline → description (DESIGN_GUIDELINES §5.3, §12). */
export function SectionIntro({
  eyebrow,
  eyebrowTone,
  heading,
  description,
  align = "left",
  className,
}: SectionIntroProps) {
  const eyebrowEl = eyebrow ? <Eyebrow tone={eyebrowTone}>{eyebrow}</Eyebrow> : null;
  const descriptionEl = description ? <div className="text-body-lg text-muted">{description}</div> : null;

  if (align === "split") {
    return (
      <div className={cn("grid gap-4 lg:grid-cols-12 lg:items-end lg:gap-8", className)}>
        <div className="min-w-0 lg:col-span-7">
          {eyebrowEl}
          <div className={cn(eyebrowEl && "mt-4")}>{heading}</div>
        </div>
        {descriptionEl ? (
          <div className="max-w-prose min-w-0 lg:col-span-5 lg:justify-self-end">{descriptionEl}</div>
        ) : null}
      </div>
    );
  }

  return (
    <div className={cn("min-w-0", align === "center" && "mx-auto max-w-3xl text-center", className)}>
      {eyebrowEl}
      <div className={cn(eyebrowEl && "mt-4")}>{heading}</div>
      {descriptionEl ? (
        <div className={cn("mt-4 max-w-prose sm:mt-6", align === "center" && "mx-auto")}>{descriptionEl}</div>
      ) : null}
    </div>
  );
}
