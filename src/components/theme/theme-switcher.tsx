"use client";

import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useSyncExternalStore } from "react";
import { DisclosureMenu } from "@/components/ui/disclosure-menu";
import { cn } from "@/lib/utils/cn";
import { THEME_STORAGE_KEY } from "./theme-script";

export type ThemePreference = "light" | "dark" | "system";

const OPTIONS: { value: ThemePreference; icon: LucideIcon }[] = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
];

// --- tiny store over the <html> data attributes (set by ThemeScript before paint) ---
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const getPreference = () => (document.documentElement.dataset.themePref as ThemePreference) || "system";
const systemPrefersDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

function apply(preference: ThemePreference, animate: boolean) {
  const root = document.documentElement;
  if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("theme-transition");
    window.setTimeout(() => root.classList.remove("theme-transition"), 400);
  }
  root.dataset.themePref = preference;
  root.dataset.theme = preference === "dark" || (preference === "system" && systemPrefersDark()) ? "dark" : "light";
  listeners.forEach((listener) => listener());
}

export function setTheme(preference: ThemePreference) {
  try {
    if (preference === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // storage blocked: the choice still applies for this page view
  }
  apply(preference, true);
}

function readStoredPreference(): ThemePreference {
  try {
    return (localStorage.getItem(THEME_STORAGE_KEY) as ThemePreference) || "system";
  } catch {
    return "system";
  }
}

/**
 * Mounted once in the root layout. Pages rendered entirely on the client (e.g. Next's
 * error shell for 404s) never execute the inline ThemeScript, so apply the theme here.
 */
export function ThemeInit() {
  useEffect(() => {
    if (!document.documentElement.dataset.theme) apply(readStoredPreference(), false);
  }, []);
  return null;
}

function useThemePreference() {
  const preference = useSyncExternalStore(subscribe, getPreference, () => "system" as ThemePreference);

  // Follow OS changes while on "system".
  useEffect(() => {
    if (preference !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => apply("system", true);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [preference]);
  return preference;
}

/**
 * Light / Dark / System switch.
 * - "menu": compact icon button with a dropdown (header).
 * - "segmented": three buttons in a row (mobile menu, settings).
 */
export function ThemeSwitcher({ variant = "menu", className }: { variant?: "menu" | "segmented"; className?: string }) {
  const t = useTranslations("Theme");
  const preference = useThemePreference();
  const Current = OPTIONS.find((o) => o.value === preference)?.icon ?? Monitor;

  const buttons = (itemClass: string) =>
    OPTIONS.map(({ value, icon: Icon }) => (
      <button
        key={value}
        type="button"
        aria-pressed={preference === value}
        onClick={() => setTheme(value)}
        className={itemClass}
      >
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {t(value)}
      </button>
    ));

  if (variant === "segmented") {
    return (
      <div
        role="group"
        aria-label={t("label")}
        className={cn("inline-flex rounded-pill bg-surface-muted p-1", className)}
      >
        {buttons(
          "inline-flex min-h-11 items-center gap-2 rounded-pill px-4 text-sm font-semibold text-muted transition-colors duration-(--motion-fast) hover:text-ink aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-card",
        )}
      </div>
    );
  }

  return (
    <DisclosureMenu
      align="end"
      ariaLabel={`${t("label")}: ${t(preference)}`}
      label={<Current aria-hidden="true" className="size-5" />}
      triggerClassName={cn(
        "size-11 justify-center rounded-pill bg-surface-muted text-ink transition-colors duration-(--motion-instant) hover:bg-border [&>svg:last-child]:hidden",
        className,
      )}
      panelClassName="min-w-44"
    >
      <div className="flex flex-col">
        {buttons(
          "flex min-h-11 w-full items-center gap-3 rounded-card-sm px-3 text-body font-medium text-ink transition-colors duration-(--motion-instant) hover:bg-surface-muted aria-pressed:font-semibold aria-pressed:text-brand-strong",
        )}
      </div>
    </DisclosureMenu>
  );
}
