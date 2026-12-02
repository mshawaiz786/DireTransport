import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/** Hidden visually, still read by screen readers (e.g. icon-only button labels). */
export function VisuallyHidden({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn("sr-only", className)} {...props} />;
}
