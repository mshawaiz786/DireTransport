import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/** Icon in a solid circle (DESIGN_GUIDELINES §7). Decorative: the text next to it carries the meaning. */
const iconCircleVariants = cva("inline-flex shrink-0 items-center justify-center rounded-pill", {
  variants: {
    tone: {
      brand: "bg-brand text-white",
      ink: "bg-ink text-surface",
      tint: "bg-tint text-brand-strong",
      onDark: "bg-dark-raised text-brand",
    },
    size: {
      sm: "size-9 [&_svg]:size-4",
      md: "size-12 [&_svg]:size-6",
      lg: "size-14 [&_svg]:size-7",
    },
  },
  defaultVariants: { tone: "brand", size: "md" },
});

type IconCircleProps = VariantProps<typeof iconCircleVariants> & {
  icon: LucideIcon;
  className?: string;
};

export function IconCircle({ icon: Icon, tone, size, className }: IconCircleProps) {
  return (
    <span aria-hidden="true" className={cn(iconCircleVariants({ tone, size }), className)}>
      <Icon strokeWidth={1.75} />
    </span>
  );
}
