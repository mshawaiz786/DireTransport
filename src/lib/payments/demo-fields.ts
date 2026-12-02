/**
 * DEMO stand-in for the payment provider's embedded card / IBAN form (Open Question 6).
 * The values live only in browser memory: they are never sent to our server or stored.
 * With the real provider, its iframe collects and validates them and we only get a token.
 */

export type DemoPaymentFields = {
  cardNumber: string;
  expiry: string;
  cvc: string;
  cardName: string;
  accountHolder: string;
  iban: string;
};

export const emptyDemoPaymentFields: DemoPaymentFields = {
  cardNumber: "",
  expiry: "",
  cvc: "",
  cardName: "",
  accountHolder: "",
  iban: "",
};

/** Test numbers, as payment providers offer them in test mode. */
export const DEMO_CARD_OK = "4242 4242 4242 4242";
export const DEMO_CARD_DECLINED = "4000 0000 0000 0002";

const digits = (s: string) => s.replace(/\D/g, "");

export const formatCardNumber = (s: string) =>
  digits(s)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, "$1 ");

export function formatExpiry(s: string) {
  const d = digits(s).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export const formatIban = (s: string) =>
  s
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 34)
    .replace(/(.{4})(?=.)/g, "$1 ");

function luhn(number: string) {
  let sum = 0;
  for (let i = 0; i < number.length; i++) {
    let n = Number(number[number.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

function ibanValid(iban: string) {
  const s = iban.replace(/\s/g, "");
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
  const rearranged = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rest = 0;
  for (const ch of rearranged) rest = (rest * 10 + Number(ch)) % 97;
  return rest === 1;
}

/** Field → error key in `BookingFlow.errors`. Empty object = valid. */
export function validateDemoPaymentFields(
  method: "card" | "sepa",
  v: DemoPaymentFields,
  now: Date,
): Partial<Record<keyof DemoPaymentFields, string>> {
  const errors: Partial<Record<keyof DemoPaymentFields, string>> = {};
  if (method === "card") {
    const number = digits(v.cardNumber);
    if (!number) errors.cardNumber = "cardNumberRequired";
    else if (number.length < 12 || !luhn(number)) errors.cardNumber = "cardNumberInvalid";

    const match = /^(\d{2})\/(\d{2})$/.exec(v.expiry);
    const month = match ? Number(match[1]) : 0;
    if (!v.expiry) errors.expiry = "expiryRequired";
    else if (!match || month < 1 || month > 12) errors.expiry = "expiryInvalid";
    else {
      const year = 2000 + Number(match[2]);
      const endOfMonth = new Date(year, month, 1);
      if (endOfMonth <= now) errors.expiry = "expiryPast";
    }

    if (!/^\d{3,4}$/.test(v.cvc)) errors.cvc = v.cvc ? "cvcInvalid" : "cvcRequired";
    if (v.cardName.trim().length < 2) errors.cardName = "nameRequired";
  } else {
    if (v.accountHolder.trim().length < 2) errors.accountHolder = "nameRequired";
    if (!v.iban.trim()) errors.iban = "ibanRequired";
    else if (!ibanValid(v.iban)) errors.iban = "ibanInvalid";
  }
  return errors;
}

/** Demo only: the decline test card simulates a refused payment. */
export const isDemoDecline = (v: DemoPaymentFields) => digits(v.cardNumber) === digits(DEMO_CARD_DECLINED);
