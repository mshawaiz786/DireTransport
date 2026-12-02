"use client";

import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils/cn";

const STEPS = ["account", "book", "track"] as const;

/** Pages that belong to "step 1: create your account" (the step is highlighted there). */
const ACCOUNT_STEP_PATHS = ["/register", "/set-password"];

/**
 * Brand panel on the left of the auth split layout (≥1024px, DESIGN_GUIDELINES §12 "Auth").
 * Decorative gradient + grain; the copy is real content, so it stays readable and translated.
 */
export function AuthAside() {
  const t = useTranslations("Auth.panel");
  const pathname = usePathname();
  const onAccountStep = ACCOUNT_STEP_PATHS.some((path) => pathname.startsWith(path));
  const welcomeBack = pathname.startsWith("/login");

  return (
    <aside
      aria-labelledby="auth-panel-title"
      className="auth-panel relative isolate flex h-full flex-col justify-end overflow-hidden rounded-panel px-8 pt-24 pb-12 text-on-dark xl:px-14 xl:pb-16"
    >
      {/* Film grain over the gradient (inline SVG: no image request, CSP-safe). */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full opacity-25 mix-blend-overlay"
      >
        <filter id="auth-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#auth-grain)" />
      </svg>

      <div className="mx-auto w-full max-w-md text-center">
        <p className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight">
          <span aria-hidden="true" className="size-5 rounded-pill border-[5px] border-on-dark" />
          Dire Transport
        </p>
        <p id="auth-panel-title" className="mt-6 text-h1 text-balance text-on-dark">
          {t(welcomeBack ? "welcomeTitle" : "title")}
        </p>
        <p className="mt-4 text-body-lg text-on-dark-muted">{t(welcomeBack ? "welcomeIntro" : "intro")}</p>

        <ol className="mt-10 space-y-3 text-left">
          {STEPS.map((step, index) => {
            const current = onAccountStep && index === 0;
            return (
              <li
                key={step}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "flex min-h-16 items-center gap-4 rounded-card-sm px-6 py-3 font-semibold",
                  current ? "bg-white text-dark shadow-floating" : "bg-white/8 text-on-dark backdrop-blur-sm",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-flex size-7 shrink-0 items-center justify-center rounded-pill text-sm tabular-nums",
                    current ? "bg-dark text-white" : "bg-white/12 text-on-dark",
                  )}
                >
                  {index + 1}
                </span>
                {t(`steps.${step}`)}
              </li>
            );
          })}
        </ol>
      </div>
    </aside>
  );
}
