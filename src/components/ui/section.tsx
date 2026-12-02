import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** Vertical rhythm + background for a page section. Pair with <Container> inside. */
const sectionVariants = cva("", {
  variants: {
    tone: {
      default: "bg-surface",
      tint: "bg-tint",
      dark: "bg-dark text-on-dark [&_:is(h1,h2,h3,h4,h5,h6)]:text-on-dark",
    },
    spacing: {
      none: "",
      sm: "py-10 sm:py-12 lg:py-16",
      md: "py-14 sm:py-16 lg:py-24",
      lg: "py-16 sm:py-20 lg:py-32",
    },
  },
  defaultVariants: { tone: "default", spacing: "md" },
});

export type SectionProps = ComponentProps<"section"> & VariantProps<typeof sectionVariants>;

export function Section({ className, tone, spacing, ...props }: SectionProps) {
  return <section className={cn(sectionVariants({ tone, spacing }), className)} {...props} />;
}
