import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { IconCircle } from "@/components/ui/icon-circle";
import { cn } from "@/lib/utils/cn";

/** Shown when a list or search has no results (DESIGN_GUIDELINES §10.17). Always offers a next step. */
export function EmptyState({
  icon,
  title,
  description,
  action,
  headingLevel: Heading = "h2",
  className,
}: {
  icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-card border border-dashed border-border-strong/50 px-6 py-12 text-center",
        className,
      )}
    >
      <IconCircle icon={icon} tone="tint" size="lg" />
      <Heading className="mt-4 text-h3">{title}</Heading>
      {description ? <p className="mt-2 max-w-md text-muted">{description}</p> : null}
      {action ? <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div> : null}
    </div>
  );
}
