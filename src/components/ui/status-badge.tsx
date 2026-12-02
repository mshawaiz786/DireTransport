import { AlertTriangle, CheckCircle2, CircleDot, PackageCheck, Truck, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export type StatusTone = "success" | "warning" | "error" | "info" | "neutral";

const tones: Record<StatusTone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  error: "bg-error-soft text-error",
  info: "bg-info-soft text-info",
  neutral: "bg-surface-muted text-ink",
};

export const statusIcons = { CheckCircle2, AlertTriangle, CircleDot, PackageCheck, Truck };

/** Status pill (DESIGN_GUIDELINES §10.15): icon + text, never color alone. */
export function StatusBadge({
  tone,
  icon: Icon,
  children,
  className,
}: {
  tone: StatusTone;
  icon: LucideIcon;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-sm font-semibold whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {children}
    </span>
  );
}
