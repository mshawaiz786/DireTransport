import "server-only";
import { getQuote, getQuoteOptions } from "./quote";
import type { DetailsStep, QuoteStep } from "@/lib/booking/schema";

/**
 * Booking domain: contract with the backend (PROJECT_BRIEF §5.2–5.3).
 * MOCK implementation until the API exists. All money values are minor units (cents), EUR.
 */

export type PickupSlot = { id: string; from: string; to: string };

export type PriceBreakdown = {
  lines: { key: "base" | "express" | "insurance"; amountMinor: number }[];
  totalMinor: number;
  vatIncludedMinor: number;
  vatRatePercent: number;
  isDemo: boolean;
};

export type BookingResult =
  | {
      status: "ok";
      bookingId: string;
      trackingNumber: string;
      totalMinor: number;
      email: string;
      /**
       * Where the label and invoice can be fetched (document id + extra params for the
       * documents route). null = not ready yet (e.g. the invoice is still being generated).
       */
      documents: {
        label: { id: string; params?: Record<string, string> } | null;
        invoice: { id: string; params?: Record<string, string> } | null;
      };
    }
  | { status: "payment_failed" }
  | { status: "error" };

export type PaymentMethod = { id: string; group: "express" | "other" };

/** Weight category for an exact weight (smallest bracket that fits), or null if too heavy. */
export async function categoryForWeight(kg: number) {
  const { weightCategories } = await getQuoteOptions();
  return weightCategories.find((w) => kg <= w.maxKg) ?? null;
}

export async function getPickupSlots(): Promise<PickupSlot[]> {
  // PROVISIONAL (Open Question 8): real slots come from the admin (holidays, cut-off times).
  return [
    { id: "am", from: "08:00", to: "12:00" },
    { id: "pm", from: "12:00", to: "17:00" },
  ];
}

export async function getPaymentMethods(): Promise<PaymentMethod[]> {
  // PROVISIONAL (Open Question 6): depends on the payment provider (Stripe or Mollie).
  return [
    { id: "apple_pay", group: "express" },
    { id: "google_pay", group: "express" },
    { id: "paypal", group: "express" },
    { id: "card", group: "other" },
    { id: "sepa", group: "other" },
  ];
}

export async function getPriceBreakdown(quote: QuoteStep, details?: DetailsStep): Promise<PriceBreakdown | null> {
  let categoryId = quote.weightCategoryId;
  if (quote.weightMode === "exact") {
    const category = await categoryForWeight(quote.exactWeightKg ?? 0);
    if (!category) return null;
    categoryId = category.id;
  }
  const standard = await getQuote({
    fromCountry: quote.fromCountry,
    toCountry: quote.toCountry,
    weightCategoryId: categoryId,
    serviceLevel: "standard",
  });
  if (standard.status !== "ok") return null;

  const lines: PriceBreakdown["lines"] = [{ key: "base", amountMinor: standard.amountMinor }];
  if (quote.serviceLevel === "express") {
    const express = await getQuote({ ...quote, weightCategoryId: categoryId, serviceLevel: "express" });
    if (express.status === "ok")
      lines.push({ key: "express", amountMinor: express.amountMinor - standard.amountMinor });
  }
  // DEMO: extra insurance as a flat surcharge (Open Question 7).
  if (details?.extraInsurance) lines.push({ key: "insurance", amountMinor: 490 });

  const totalMinor = lines.reduce((sum, line) => sum + line.amountMinor, 0);
  const vatRatePercent = 19; // DEMO: VAT rules need the tax adviser's sign-off (PROJECT_BRIEF §15).
  const vatIncludedMinor = Math.round(totalMinor - totalMinor / (1 + vatRatePercent / 100));
  return { lines, totalMinor, vatIncludedMinor, vatRatePercent, isDemo: true };
}

export async function createBooking(
  quote: QuoteStep,
  details: DetailsStep,
  /** A provider method id ("card", "paypal" …) or a saved method ("saved:pm_…"). */
  paymentMethod: string,
  /** savePaymentMethod: keep a new card / SEPA mandate on the customer's provider record (with SCA). */
  options: { savePaymentMethod: boolean } = { savePaymentMethod: false },
): Promise<BookingResult> {
  const breakdown = await getPriceBreakdown(quote, details);
  if (!breakdown) return { status: "error" };
  await new Promise((resolve) => setTimeout(resolve, 900)); // simulated payment
  // DEMO hook so the "payment failed" state can be tested: an email containing "+fail".
  if (details.email.includes("+fail")) return { status: "payment_failed" };
  const id = Math.random().toString(36).slice(2, 10).toUpperCase();
  void paymentMethod;
  void options;
  return {
    status: "ok",
    bookingId: id,
    trackingNumber: `DT${id}`,
    totalMinor: breakdown.totalMinor,
    email: details.email,
    // Mock: the documents route builds demo files from the tracking number (+ total for the invoice).
    documents: {
      label: { id: `DT${id}` },
      invoice: { id: `DT${id}`, params: { total: String(breakdown.totalMinor) } },
    },
  };
}
