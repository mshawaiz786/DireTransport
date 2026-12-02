import type { SavedPaymentMethod } from "@/lib/api/account";

/** Client-safe helpers for saved payment methods (portal tab and checkout). */

export type ExpiryStatus = "ok" | "soon" | "expired" | "none";

/** A card works until the end of its expiry month. "soon" = within the next 60 days. */
export const EXPIRY_WARNING_DAYS = 60;

export function expiryStatus(method: Pick<SavedPaymentMethod, "expMonth" | "expYear">, now: Date): ExpiryStatus {
  if (!method.expMonth || !method.expYear) return "none";
  const end = Date.UTC(method.expYear, method.expMonth, 1); // first moment after the expiry month
  const left = end - now.getTime();
  if (left <= 0) return "expired";
  if (left <= EXPIRY_WARNING_DAYS * 86_400_000) return "soon";
  return "ok";
}

/** Card network names are brand names: shown as-is in every language. */
const BRAND_NAMES: Record<string, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  maestro: "Maestro",
  cartes_bancaires: "Cartes Bancaires",
};

export function brandName(brand: string | undefined) {
  return brand ? (BRAND_NAMES[brand] ?? brand) : "";
}

/** "08/28" */
export function formatExpiry(method: Pick<SavedPaymentMethod, "expMonth" | "expYear">) {
  if (!method.expMonth || !method.expYear) return "";
  return `${String(method.expMonth).padStart(2, "0")}/${String(method.expYear).slice(-2)}`;
}

/** Prefix for a saved method's value in the checkout's payment choice ("saved:pm_…"). */
export const SAVED_PREFIX = "saved:";
