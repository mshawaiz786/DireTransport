"use server";

import { detailsStepSchema, paymentStepSchema, quoteStepSchema } from "@/lib/booking/schema";
import { expiryStatus, SAVED_PREFIX } from "@/lib/payments/saved-methods";
import { getSavedPaymentMethods } from "./account";
import { createBooking, getPriceBreakdown, type BookingResult, type PriceBreakdown } from "./booking";
import { getSession } from "./session";

/** Server-side re-validation of every step: the browser's checks are a convenience, not a guarantee. */

export async function fetchBreakdown(quoteInput: unknown, detailsInput?: unknown): Promise<PriceBreakdown | null> {
  const quote = quoteStepSchema.safeParse(quoteInput);
  if (!quote.success) return null;
  const details = detailsInput ? detailsStepSchema.safeParse(detailsInput) : null;
  try {
    return await getPriceBreakdown(quote.data, details?.success ? details.data : undefined);
  } catch {
    return null;
  }
}

export async function submitBooking(input: {
  quote: unknown;
  details: unknown;
  payment: unknown;
}): Promise<BookingResult> {
  const quote = quoteStepSchema.safeParse(input.quote);
  const details = detailsStepSchema.safeParse(input.details);
  const payment = paymentStepSchema.safeParse(input.payment);
  if (!quote.success || !details.success || !payment.success) return { status: "error" };
  try {
    const session = await getSession();
    const method = payment.data.paymentMethod;
    if (method.startsWith(SAVED_PREFIX)) {
      // A saved method must belong to the signed-in customer and still be usable.
      // (Backend: the provider's customer record is the source of truth.)
      if (!session) return { status: "error" };
      const id = method.slice(SAVED_PREFIX.length);
      const saved = (await getSavedPaymentMethods()).find((m) => m.id === id);
      if (!saved || expiryStatus(saved, new Date()) === "expired") return { status: "error" };
    }
    // Backend: creates the booking + guest account (PROJECT_BRIEF §5.3) and starts payment.
    return await createBooking(quote.data, details.data, payment.data.paymentMethod, {
      // Saving a new method needs an account to save it to.
      savePaymentMethod: !!session && payment.data.savePaymentMethod,
    });
  } catch {
    return { status: "error" };
  }
}
