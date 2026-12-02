"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "./button";

/**
 * Confirmation dialog on native <dialog> (focus trap, Escape, inert background).
 * Focus starts on Cancel so a stray Enter never confirms a destructive action.
 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel,
  tone = "danger",
  loading = false,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  children?: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  tone?: "danger" | "default";
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-card border border-border bg-surface p-6 text-ink shadow-floating backdrop:bg-black/50"
    >
      <h2 id="confirm-title" className="text-h3">
        {title}
      </h2>
      {children ? <div className="mt-3 text-text">{children}</div> : null}
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" autoFocus onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button
          onClick={onConfirm}
          loading={loading}
          className={tone === "danger" ? "bg-error text-white hover:bg-error/90 dark:text-surface" : undefined}
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
