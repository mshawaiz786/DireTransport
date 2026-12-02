"use client";

import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Toast notifications for confirmations after an action ("Address saved").
 * Rules (DESIGN_GUIDELINES §10.17):
 * - Not for errors that block the user: show those inline with <Alert>.
 * - Success/info dismiss after 6s, paused while hovered or focused. Errors/warnings stay until closed.
 * - Rendered bottom-center (mobile) / bottom-right (desktop), never over the focused element.
 * - Announced through a polite live region (errors: assertive).
 *
 * Usage (client components): toast({ tone: "success", title: "Address saved" })
 */
export type ToastTone = "success" | "error" | "warning" | "info";
type ToastItem = { id: number; tone: ToastTone; title: string; description?: string };

let toasts: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

export function toast(input: Omit<ToastItem, "id">) {
  toasts = [...toasts.slice(-2), { ...input, id: nextId++ }]; // max 3 visible
  emit();
}

function dismiss(id: number) {
  toasts = toasts.filter((item) => item.id !== id);
  emit();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const EMPTY: ToastItem[] = [];

const icons = { success: CheckCircle2, error: XCircle, warning: AlertTriangle, info: Info };
const iconColor = { success: "text-success", error: "text-error", warning: "text-warning", info: "text-info" };

function ToastCard({ item, closeLabel }: { item: ToastItem; closeLabel: string }) {
  const Icon = icons[item.tone];
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sticky = item.tone === "error" || item.tone === "warning";

  const start = () => {
    if (!sticky) timer.current = setTimeout(() => dismiss(item.id), 6000);
  };
  const stop = () => clearTimeout(timer.current);

  useEffect(() => {
    start();
    return stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- start once per toast
  }, []);

  return (
    <li
      onMouseEnter={stop}
      onMouseLeave={start}
      onFocus={stop}
      onBlur={start}
      className="pointer-events-auto flex w-full gap-3 rounded-card-sm border border-border bg-surface p-4 shadow-floating motion-safe:animate-[toast-in_var(--motion-base)_var(--ease-out-soft)]"
    >
      <Icon aria-hidden="true" className={cn("mt-0.5 size-5 shrink-0", iconColor[item.tone])} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{item.title}</p>
        {item.description ? <p className="mt-1 text-sm text-text">{item.description}</p> : null}
      </div>
      <button
        type="button"
        onClick={() => dismiss(item.id)}
        className="-m-2 inline-flex size-9 shrink-0 items-center justify-center rounded-pill text-muted hover:bg-surface-muted hover:text-ink"
      >
        <X aria-hidden="true" className="size-4" />
        <span className="sr-only">{closeLabel}</span>
      </button>
    </li>
  );
}

/** Mount once in the root layout. */
export function Toaster({ label, closeLabel }: { label: string; closeLabel: string }) {
  const items = useSyncExternalStore(
    subscribe,
    () => toasts,
    () => EMPTY,
  );
  const urgent = items.some((item) => item.tone === "error");

  return (
    <section
      aria-label={label}
      aria-live={urgent ? "assertive" : "polite"}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-(--z-toast) flex justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:justify-end sm:p-6"
    >
      <ol className="flex w-full max-w-sm flex-col gap-3">
        {items.map((item) => (
          <ToastCard key={item.id} item={item} closeLabel={closeLabel} />
        ))}
      </ol>
    </section>
  );
}
