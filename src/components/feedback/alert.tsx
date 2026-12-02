import { cva, type VariantProps } from "class-variance-authority";
import { AlertTriangle, CheckCircle2, Info, XCircle, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Inline message for success, error, warning and info states (DESIGN_GUIDELINES §10.17).
 * Always icon + title/text: never color alone.
 *
 * - error  → role="alert" (announced immediately)
 * - others → role="status" (announced politely)
 * Pass `live={false}` for messages that are present on page load and shouldn't be announced.
 */
const alertVariants = cva("flex gap-3 rounded-card-sm border p-4 text-body", {
  variants: {
    tone: {
      success: "border-success/30 bg-success-soft text-ink [&_[data-icon]]:text-success",
      error: "border-error/30 bg-error-soft text-ink [&_[data-icon]]:text-error",
      warning: "border-warning/30 bg-warning-soft text-ink [&_[data-icon]]:text-warning",
      info: "border-info/30 bg-info-soft text-ink [&_[data-icon]]:text-info",
    },
  },
  defaultVariants: { tone: "info" },
});

const icons: Record<NonNullable<VariantProps<typeof alertVariants>["tone"]>, LucideIcon> = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
};

export type AlertTone = keyof typeof icons;

type AlertProps = VariantProps<typeof alertVariants> & {
  title?: ReactNode;
  children?: ReactNode;
  /** Optional actions (retry button, link). */
  action?: ReactNode;
  live?: boolean;
  className?: string;
  id?: string;
};

export function Alert({ tone = "info", title, children, action, live = true, className, id }: AlertProps) {
  const Icon = icons[tone ?? "info"];
  const role = live ? (tone === "error" ? "alert" : "status") : undefined;
  return (
    <div id={id} role={role} className={cn(alertVariants({ tone }), className)}>
      <Icon data-icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-semibold text-ink">{title}</p> : null}
        {children ? <div className={cn("text-text", title && "mt-1")}>{children}</div> : null}
        {action ? <div className="mt-3 flex flex-wrap gap-3">{action}</div> : null}
      </div>
    </div>
  );
}
