import { cva, type VariantProps } from "class-variance-authority";
import { ArrowRight } from "lucide-react";
import type { ComponentProps } from "react";
import { Spinner } from "@/components/feedback/spinner";
import { cn } from "@/lib/utils/cn";

/**
 * Pill-shaped buttons (PROJECT_BRIEF §14.2).
 * - Primary uses brand-strong (#F05A28, client decision; white on it is 3.4:1, see DECISIONS).
 * - Dark: near-black pill for the calm main action next to orange (Lumi reference). Pair with <ButtonArrow>.
 * - Every size meets the 24×24px minimum target (WCAG 2.5.8); md and lg meet 44px.
 *
 * Use `buttonVariants()` to style a <Link> as a button:
 *   <Link href="/" className={buttonVariants({ variant: "secondary" })}>…</Link>
 */
const buttonStyles = cva(
  [
    "group/btn inline-flex shrink-0 items-center justify-center gap-2 rounded-pill font-semibold whitespace-nowrap",
    "transition-colors duration-200 ease-out-soft",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:size-5 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary: "bg-brand-strong text-on-brand hover:bg-brand-stronger",
        dark: "bg-ink text-surface hover:bg-ink/85",
        secondary: "border border-ink bg-surface text-ink hover:bg-tint",
        ghost: "text-ink hover:bg-tint",
        inverse: "bg-surface text-ink hover:bg-tint",
        link: "rounded-none px-0 text-brand-strong underline underline-offset-4 hover:text-brand-stronger",
      },
      size: {
        sm: "min-h-9 px-4 text-sm",
        md: "min-h-11 px-6 text-body",
        lg: "min-h-13 px-8 text-body-lg",
        icon: "size-11 p-0",
      },
      fullWidth: {
        true: "w-full",
      },
    },
    compoundVariants: [{ variant: "link", className: "min-h-0 px-0" }],
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

/**
 * Button classes with Tailwind conflicts resolved, so a passed className
 * (e.g. "hidden lg:inline-flex" or "px-4") reliably overrides the defaults.
 */
export function buttonVariants(props?: Parameters<typeof buttonStyles>[0]) {
  return cn(buttonStyles(props));
}

/**
 * Round arrow chip at the end of a pill button ("Get started →", Lumi reference).
 * Put it last inside the button and give the button `pr-1.5` so the chip sits in the corner.
 */
export function ButtonArrow({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-pill transition-transform duration-(--motion-fast) ease-out-soft group-hover/btn:translate-x-0.5 [&_svg]:size-4!",
        tone === "light" ? "bg-surface text-ink" : "bg-ink text-surface",
        className,
      )}
    >
      <ArrowRight strokeWidth={2.25} />
    </span>
  );
}

export type ButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonStyles> & {
    /**
     * Shows a spinner and blocks repeat clicks, but keeps the button focusable
     * (aria-disabled, not disabled) so keyboard and screen-reader users don't lose their place.
     */
    loading?: boolean;
  };

export function Button({
  className,
  variant,
  size,
  fullWidth,
  type = "button",
  loading = false,
  children,
  onClick,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      aria-disabled={loading || props["aria-disabled"] || undefined}
      // Only attach a handler when needed, so <Button> also works in Server Components.
      onClick={
        loading || onClick
          ? (event) => {
              if (loading) {
                event.preventDefault();
                return;
              }
              onClick?.(event);
            }
          : undefined
      }
      className={cn(buttonVariants({ variant, size, fullWidth }), loading && "cursor-progress", className)}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
}
