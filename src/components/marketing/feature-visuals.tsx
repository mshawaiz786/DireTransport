import { Check, CircleCheck, FileText, Mail, MapPin, Package, Truck, UserPlus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Feature visuals (DESIGN_GUIDELINES §10.22): small, live-coded previews of what the platform
 * actually does, used instead of plain icons on feature cards. Built from the design tokens, so they
 * stay sharp, follow dark mode and match the real portal. Decorative (aria-hidden): the card's
 * title and text carry the meaning. No prices or business facts inside.
 */

export type FeatureVisualName = "invoicing" | "einvoice" | "team" | "vat" | "guest" | "prices" | "tracking";

const SAMPLE_NUMBERS = ["DT1A2B3C4D", "DT7K9M2P4Q", "DT3X8N5R1W"];

function Frame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative isolate flex h-40 items-center justify-center overflow-hidden rounded-card-sm bg-tint p-4",
        className,
      )}
    >
      <div className="absolute inset-0 -z-10 pattern-dots [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent)] opacity-60" />
      {children}
    </div>
  );
}

const card = "w-full max-w-60 rounded-card-sm border border-border bg-surface p-3 shadow-card text-xs";

export async function FeatureVisual({ name, className }: { name: FeatureVisualName; className?: string }) {
  const t = await getTranslations("Visuals");
  switch (name) {
    case "invoicing":
      return (
        <Frame className={className}>
          <div className={card}>
            <p className="flex items-center justify-between font-semibold text-ink">
              {t("monthlyInvoice")}
              <span className="rounded-pill bg-surface-muted px-2 py-0.5 text-[0.65rem] text-muted">{t("month")}</span>
            </p>
            <ul className="mt-2 space-y-1.5">
              {SAMPLE_NUMBERS.map((n) => (
                <li key={n} className="flex items-center gap-2 text-text">
                  <Package className="size-3.5 text-muted" />
                  <span className="font-mono text-[0.68rem]">{n}</span>
                  <span className="ml-auto h-1.5 w-8 rounded-pill bg-border" />
                </li>
              ))}
            </ul>
            <p className="mt-2.5 flex items-center gap-1.5 rounded-pill bg-brand px-2.5 py-1 font-semibold text-on-brand">
              <FileText className="size-3.5" />
              {t("combined", { count: SAMPLE_NUMBERS.length })}
            </p>
          </div>
        </Frame>
      );
    case "einvoice":
      return (
        <Frame className={className}>
          <div className="flex flex-col items-center gap-2.5">
            <div className="flex items-end gap-2.5">
              {(
                [
                  ["PDF", "bg-error-soft text-error"],
                  ["XML", "bg-ink text-surface"],
                ] as const
              ).map(([ext, tone], i) => (
                <div key={ext} className={cn(card, "w-24 p-2.5", i === 1 && "-translate-y-2")}>
                  <span className={cn("inline-flex rounded-md px-1.5 py-0.5 text-[0.65rem] font-bold", tone)}>
                    {ext}
                  </span>
                  <span className="mt-2 block h-1.5 w-full rounded-pill bg-border" />
                  <span className="mt-1.5 block h-1.5 w-3/4 rounded-pill bg-border" />
                  {ext === "XML" ? (
                    <span className="mt-1.5 block truncate font-mono text-[0.55rem] leading-tight text-muted">
                      &lt;rsm:Cross…&gt;
                    </span>
                  ) : (
                    <span className="mt-1.5 block h-1.5 w-1/2 rounded-pill bg-border" />
                  )}
                </div>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {["ZUGFeRD", "XRechnung"].map((b) => (
                <span
                  key={b}
                  className="inline-flex items-center gap-1 rounded-pill border border-border bg-surface px-2 py-0.5 text-[0.65rem] font-semibold text-ink shadow-soft"
                >
                  <Check className="size-3 text-success" />
                  {b}
                </span>
              ))}
            </div>
          </div>
        </Frame>
      );
    case "team":
      return (
        <Frame className={className}>
          <div className={card}>
            <ul className="space-y-2">
              {(
                [
                  ["AM", "owner", "bg-brand text-on-brand"],
                  ["JK", "admin", "bg-ink text-surface"],
                  ["LS", "finance", "bg-surface-muted text-ink"],
                ] as const
              ).map(([initials, role, tone]) => (
                <li key={initials} className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex size-6 items-center justify-center rounded-pill text-[0.6rem] font-bold",
                      tone,
                    )}
                  >
                    {initials}
                  </span>
                  <span className="h-1.5 w-14 rounded-pill bg-border" />
                  <span className="ml-auto rounded-pill bg-surface-muted px-2 py-0.5 text-[0.62rem] font-semibold text-ink">
                    {t(`roles.${role}`)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 rounded-pill border border-dashed border-border-strong py-1 font-semibold text-ink">
              <UserPlus className="size-3.5" />
              {t("invite")}
            </p>
          </div>
        </Frame>
      );
    case "vat":
      return (
        <Frame className={className}>
          <div className={card}>
            <p className="font-semibold text-ink">{t("vatId")}</p>
            <p className="mt-1.5 flex items-center rounded-md border border-border-strong bg-surface px-2.5 py-1.5 font-mono text-[0.72rem] text-ink">
              DE123456789
              <CircleCheck className="ml-auto size-4 text-success" />
            </p>
            <p className="mt-2 inline-flex items-center gap-1 rounded-pill bg-success-soft px-2 py-0.5 text-[0.65rem] font-semibold text-success">
              <Check className="size-3" />
              {t("valid")}
            </p>
          </div>
        </Frame>
      );
    case "guest":
      return (
        <Frame className={className}>
          <div className={card}>
            <p className="font-semibold text-ink">{t("email")}</p>
            <p className="mt-1.5 flex items-center gap-1.5 rounded-md border border-border-strong px-2.5 py-1.5 text-muted">
              <Mail className="size-3.5" />
              name@example.com
            </p>
            <p className="mt-2.5 rounded-pill bg-brand py-1 text-center font-semibold text-on-brand">
              {t("continueGuest")}
            </p>
          </div>
        </Frame>
      );
    case "prices":
      return (
        <Frame className={className}>
          <div className={card}>
            {(["base", "surcharges", "vat"] as const).map((row) => (
              <p key={row} className="flex items-center justify-between py-0.5 text-text">
                {t(`price.${row}`)}
                <span className="h-1.5 w-10 rounded-pill bg-border" />
              </p>
            ))}
            <p className="mt-1.5 flex items-center justify-between border-t border-border pt-1.5 font-semibold text-ink">
              {t("price.total")}
              <span className="h-2 w-14 rounded-pill bg-brand" />
            </p>
          </div>
        </Frame>
      );
    case "tracking":
      return (
        <Frame className={className}>
          <div className={card}>
            <ol className="space-y-2">
              {(
                [
                  ["booked", Check, true],
                  ["transit", Truck, true],
                  ["delivered", MapPin, false],
                ] as const
              ).map(([step, Icon, done], i) => (
                <li key={step} className="flex items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex size-5 items-center justify-center rounded-pill",
                      done ? "bg-brand text-on-brand" : "border border-border-strong text-muted",
                      i === 1 && "ring-4 ring-brand/20",
                    )}
                  >
                    <Icon className="size-3" />
                  </span>
                  <span className={cn("font-medium", done ? "text-ink" : "text-muted")}>{t(`steps.${step}`)}</span>
                </li>
              ))}
            </ol>
          </div>
        </Frame>
      );
  }
}
