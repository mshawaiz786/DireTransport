"use client";

import { useEffect, useState } from "react";

/**
 * Keyboard hint inside the shell search ("⌘ K" on Apple devices, "Ctrl K" elsewhere) and the
 * shortcut itself: focuses the input with the given id. Hidden from screen readers; the input
 * gets aria-keyshortcuts instead.
 */
export function SearchShortcut({ inputId }: { inputId: string }) {
  const [mac, setMac] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- platform is only known on the client
    setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        const input = document.getElementById(inputId);
        if (input) {
          event.preventDefault();
          input.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inputId]);

  return (
    <kbd
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 items-center gap-0.5 rounded-md border border-border bg-surface px-1.5 py-0.5 font-sans text-sm text-muted lg:inline-flex"
    >
      {mac ? "⌘" : "Ctrl"} K
    </kbd>
  );
}
