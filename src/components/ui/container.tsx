import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ElementType } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Horizontal page gutter + max width. Use it for every section's content so
 * edges line up from 320px to 2560px+ and content never touches the screen edge.
 */
const containerVariants = cva("mx-auto w-full", {
  variants: {
    size: {
      content: "max-w-content px-(--gutter)",
      /** Header bar and app shells (portal, admin): smaller side space so navigation fits. */
      wide: "max-w-wide px-(--gutter-app)",
      /** The gutter sits outside the reading width, so wide-screen gutters never squeeze the text column. */
      prose: "max-w-[calc(var(--container-prose)+2*var(--gutter))] px-(--gutter)",
      full: "max-w-none px-(--gutter)",
    },
  },
  defaultVariants: { size: "content" },
});

type ContainerProps<T extends ElementType> = {
  as?: T;
} & VariantProps<typeof containerVariants> &
  Omit<ComponentProps<T>, "as">;

export function Container<T extends ElementType = "div">({ as, size, className, ...props }: ContainerProps<T>) {
  const Component: ElementType = as ?? "div";
  return <Component className={cn(containerVariants({ size }), className)} {...props} />;
}
