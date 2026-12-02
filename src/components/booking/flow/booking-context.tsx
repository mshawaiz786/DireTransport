"use client";

import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import type { BookingDraft, DetailsStep, QuoteStep } from "@/lib/booking/schema";

/**
 * Booking draft shared by the three steps. Lives in the (booking) layout, which
 * persists across step navigation. Mirrored to sessionStorage so a refresh doesn't
 * lose the user's input (strictly necessary for the requested service; cleared
 * after booking and when the tab closes). Never localStorage: no personal data at rest.
 */
const STORAGE_KEY = "dt-booking-draft";

type BookingContextValue = {
  draft: BookingDraft;
  /** false until sessionStorage has been read (avoid "session expired" flashes). */
  hydrated: boolean;
  setQuote: (quote: QuoteStep) => void;
  setDetails: (details: DetailsStep) => void;
  reset: () => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

function readStorage(): BookingDraft {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as BookingDraft) : {};
  } catch {
    return {};
  }
}

function writeStorage(draft: BookingDraft) {
  try {
    if (Object.keys(draft).length) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Private mode or storage disabled: the flow still works within the session.
  }
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<BookingDraft>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser-only storage
    setDraft(readStorage());
    setHydrated(true);
  }, []);

  const update = useCallback((next: BookingDraft) => {
    setDraft(next);
    writeStorage(next);
  }, []);

  const value: BookingContextValue = {
    draft,
    hydrated,
    setQuote: (quote) => update({ ...draft, quote }),
    setDetails: (details) => update({ ...draft, details }),
    reset: () => update({}),
  };

  return <BookingContext value={value}>{children}</BookingContext>;
}

export function useBooking() {
  const context = use(BookingContext);
  if (!context) throw new Error("useBooking must be used inside <BookingProvider>");
  return context;
}
