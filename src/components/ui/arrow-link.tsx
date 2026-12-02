import { ArrowRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

type ArrowLinkProps = ComponentProps<typeof Link> & {
  children: ReactNode;
  /** Extra text for screen readers, e.g. "about live tracking" → "Learn more about live tracking". */
  srContext?: string;
  tone?: "light" | "dark";
};

/** "Learn more →" link with an orange arrow circle (DESIGN_GUIDELINES §10.3). */
export function ArrowLink({ children, srContext, tone = "light", className, ...props }: ArrowLinkProps) {
  return (
    <Link
      className={cn(
        "group/arrow inline-flex min-h-6 items-center gap-2 text-sm font-semibold",
        tone === "light" ? "text-brand-strong hover:text-brand-stronger" : "text-brand",
        className,
      )}
      {...props}
    >
      <span>
        {children}
        {srContext ? <span className="sr-only"> {srContext}</span> : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-5 items-center justify-center rounded-pill text-on-brand",
          "transition-transform duration-(--motion-fast) ease-out-soft group-hover/arrow:translate-x-0.5",
          tone === "light" ? "bg-brand-strong" : "bg-brand",
        )}
      >
        <ArrowRight className="size-3" strokeWidth={2.5} />
      </span>
    </Link>
  );
}
