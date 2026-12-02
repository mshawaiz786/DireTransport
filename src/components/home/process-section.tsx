import { CalendarCheck, Check, ChevronRight, MapPin, Truck } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { BookingCta } from "@/components/home/booking-cta";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Flag } from "@/components/ui/flag";
import { Section } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";
import { getRoutePrices } from "@/lib/api/quote";
import { cn } from "@/lib/utils/cn";

const STEPS = ["price", "pickup", "track", "delivered"] as const;

/**
 * "How it works" (#how-it-works, DESIGN_GUIDELINES §10.19), 2026-11-29 redesign. Used on the home
 * page and on service, pricing, destination, route and business pages:
 * a dark panel with four step cards in the brand palette (near-black + orange). Each card shows a
 * small, live-coded picture of that step in the product (decorative, aria-hidden); the step title
 * and text carry the content. Orange chevrons link the steps on wide screens. No scroll effects.
 */
export async function ProcessSection({
  cta = "widget",
}: {
  /** "widget": the page has the booking card (#booking-widget) to jump to; "book": open the booking flow. */
  cta?: "widget" | "book";
} = {}) {
  const [t, tStates, format, locale, prices] = await Promise.all([
    getTranslations("Home.journey"),
    getTranslations("Tracking.states"),
    getFormatter(),
    getLocale(),
    getRoutePrices("DE", "FR"),
  ]);
  const row = prices.rows.find((r) => r.weight.id === "w5");
  const price =
    row?.standardMinor != null ? format.number(row.standardMinor / 100, { style: "currency", currency: "EUR" }) : "–";
  const days = [0, 1, 2, 3, 4].map((d) =>
    new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 1, 2 + d))),
  );
  const ctaClass = buttonVariants({ className: "shrink-0 self-start pr-1.5 pl-6 lg:self-auto" });
  const berlin = t("cities.berlin");
  const paris = t("cities.paris");

  const graphics: Record<(typeof STEPS)[number], ReactNode> = {
    price: (
      <MiniCard>
        <p className="flex items-center justify-between text-xs font-semibold text-white">
          {t("graphics.priceTitle")}
          <span className="rounded-pill bg-white/10 px-2 py-0.5 text-[0.65rem] font-medium text-white/70">
            {t("graphics.example")}
          </span>
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-white/85">
          <Flag code="DE" className="ring-white/20" /> {berlin}
          <span className="text-white/40">→</span>
          <Flag code="FR" className="ring-white/20" /> {paris}
        </p>
        <div className="mt-2.5 flex gap-1.5">
          {[2, 5, 10].map((kg) => (
            <span
              key={kg}
              className={cn(
                "rounded-pill border px-2 py-0.5 text-[0.65rem] font-semibold whitespace-nowrap",
                kg === 5 ? "border-brand bg-brand/15 text-white" : "border-white/15 text-white/70",
              )}
            >
              ≤ {format.number(kg)} kg
            </span>
          ))}
        </div>
        <p className="mt-2.5 flex items-baseline gap-1.5 border-t border-white/10 pt-2">
          <span className="text-lg font-bold text-white tabular-nums">{price}</span>
          <span className="text-[0.65rem] text-white/60">{t("graphics.vat")}</span>
        </p>
      </MiniCard>
    ),
    pickup: (
      <MiniCard>
        <div className="grid grid-cols-5 gap-1">
          {days.map((d, i) => (
            <span
              key={d}
              className={cn(
                "rounded-md py-1.5 text-center text-[0.65rem] font-semibold",
                i === 2 ? "bg-brand text-white" : "bg-white/8 text-white/70",
              )}
            >
              {d}
            </span>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-2 rounded-md bg-white/6 px-2.5 py-2 text-xs font-semibold text-white">
          <CalendarCheck className="size-4 shrink-0 text-brand" />
          {t("graphics.pickupTitle")}
        </p>
      </MiniCard>
    ),
    track: (
      <MiniCard>
        <svg viewBox="0 0 200 56" className="h-14 w-full" fill="none">
          <path
            d="M8 44 C 60 44, 70 12, 120 14 S 180 30, 192 12"
            stroke="rgb(255 255 255 / 0.18)"
            strokeWidth="3"
            strokeDasharray="2 6"
            strokeLinecap="round"
          />
          <path d="M8 44 C 60 44, 70 12, 120 14" stroke="var(--color-brand)" strokeWidth="3" strokeLinecap="round" />
          <circle cx="8" cy="44" r="5" fill="var(--color-brand)" stroke="#fff" strokeWidth="2" />
          <circle cx="192" cy="12" r="5" fill="#1c1c1c" stroke="rgb(255 255 255 / 0.5)" strokeWidth="2" />
        </svg>
        <span className="absolute top-[1.15rem] left-[58%] inline-flex size-7 -translate-x-1/2 items-center justify-center rounded-pill bg-brand text-white ring-4 ring-brand/25">
          <Truck className="size-3.5" />
        </span>
        <div className="mt-1 flex items-center justify-between text-[0.65rem] text-white/60">
          <span>{berlin}</span>
          <span>{paris}</span>
        </div>
        <p className="mt-2 flex items-center justify-between rounded-md bg-white/6 px-2.5 py-1.5 text-xs">
          <span className="font-mono text-[0.65rem] text-white/70">DT00001HDX</span>
          <span className="inline-flex items-center gap-1 font-semibold text-white">
            <span className="size-1.5 rounded-pill bg-brand" />
            {tStates("in_transit")}
          </span>
        </p>
      </MiniCard>
    ),
    delivered: (
      <MiniCard className="flex items-center gap-3">
        <span className="relative inline-flex size-12 shrink-0 items-center justify-center rounded-pill bg-brand text-white">
          <span className="absolute inset-0 rounded-pill ring-8 ring-brand/20" />
          <Check className="size-6" strokeWidth={3} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white">{t("graphics.deliveredTitle")}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[0.7rem] text-white/65">
            <MapPin className="size-3 shrink-0 text-brand" />
            {t("graphics.deliveredText")}
          </p>
        </div>
      </MiniCard>
    ),
  };

  return (
    <Section id="how-it-works" spacing="sm" aria-labelledby="how-it-works-title">
      <Container>
        <div className="relative isolate overflow-hidden rounded-panel bg-dark px-5 py-12 sm:px-10 lg:px-14 lg:py-16 dark:border dark:border-dark-border">
          {/* Brand glow + faded dot matrix (decorative). */}
          <div aria-hidden="true" className="absolute -top-32 -right-32 -z-10 size-[28rem] opacity-40 glow-brand" />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 pattern-dots [mask-image:linear-gradient(to_bottom,black,transparent_60%)] opacity-25"
          />

          <div className="flex reveal flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <Eyebrow tone="onDark">{t("eyebrow")}</Eyebrow>
              <h2 id="how-it-works-title" className="mt-5 text-h1 text-white">
                {t("title")}
              </h2>
              <p className="mt-4 max-w-prose text-body-lg text-white/75">{t("intro")}</p>
            </div>
            {cta === "widget" ? (
              <BookingCta className={ctaClass}>
                {t("cta")}
                <ButtonArrow />
              </BookingCta>
            ) : (
              <Link href="/book" className={ctaClass}>
                {t("cta")}
                <ButtonArrow />
              </Link>
            )}
          </div>

          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-5">
            {STEPS.map((key, i) => (
              <li
                key={key}
                className="relative flex reveal flex-col rounded-card border border-dark-border bg-dark-raised p-2 pb-6"
                style={{ "--reveal-index": i } as React.CSSProperties}
              >
                <div
                  aria-hidden="true"
                  data-decorative=""
                  className="relative isolate flex h-44 items-center justify-center overflow-hidden rounded-card-sm bg-[#141414] p-4"
                >
                  <div className="absolute inset-0 -z-10 pattern-dots [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,black,transparent)] opacity-30" />
                  {graphics[key]}
                </div>
                <div className="mt-5 px-4">
                  <p className="font-mono text-sm font-semibold text-brand">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-1.5 text-h3 text-white">{t(`steps.${key}.title`)}</h3>
                  <p className="mt-2 text-white/70">{t(`steps.${key}.text`)}</p>
                </div>
                {/* Link to the next step (wide screens). */}
                {i < STEPS.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-[5.25rem] -right-[1.1rem] z-10 hidden size-8 items-center justify-center rounded-pill bg-brand text-white ring-4 ring-dark lg:inline-flex"
                  >
                    <ChevronRight className="size-4" strokeWidth={2.5} />
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </Section>
  );
}

function MiniCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative w-full max-w-60 rounded-card-sm border border-white/10 bg-[#222] p-3 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.8)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
