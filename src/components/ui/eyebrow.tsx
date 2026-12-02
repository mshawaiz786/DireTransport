import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Small pill label above a section headline (DESIGN_GUIDELINES §10.1). Not a heading.
 * An orange dot leads the text (Lumi reference): it marks the label, it carries no meaning.
 */
const eyebrowVariants = cva(
  "inline-flex items-center gap-2 rounded-pill border py-1 pr-3.5 pl-3 text-sm font-medium before:size-1.5 before:shrink-0 before:rounded-pill before:bg-brand before:content-['']",
  {
    variants: {
      tone: {
        default: "border-border bg-surface text-ink shadow-soft",
        onTint: "border-border bg-surface text-ink shadow-soft",
        onDark: "border-white/15 bg-white/10 text-on-dark backdrop-blur-sm",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

export type EyebrowProps = ComponentProps<"p"> & VariantProps<typeof eyebrowVariants>;

export function Eyebrow({ className, tone, ...props }: EyebrowProps) {
  return <p className={cn(eyebrowVariants({ tone }), className)} {...props} />;
}
