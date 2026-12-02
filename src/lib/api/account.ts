import "server-only";
import { TRACKING_STATES, type TrackingState } from "./tracking";

/**
 * Customer portal data (PROJECT_BRIEF §6). MOCK until the backend exists; the same
 * API will serve the mobile apps (§6.4). All money in minor units (cents), EUR.
 */

export type Account = {
  name: string;
  email: string;
  phone: string;
  locale: string;
  isBusiness: boolean;
  isDemo: boolean;
};

export type ShipmentSummary = {
  id: string;
  trackingNumber: string;
  createdAt: string;
  state: TrackingState;
  fromCountry: string;
  fromCity: string;
  toCountry: string;
  toCity: string;
  recipientName: string;
  weightCategoryId: string;
  serviceLevel: "standard" | "express";
  totalMinor: number;
};

export type Invoice = {
  id: string;
  number: string;
  issuedAt: string;
  totalMinor: number;
  status: "paid" | "open";
  shipmentId: string;
};

export type SavedAddress = {
  id: string;
  label: string;
  name: string;
  company: string;
  street: string;
  postcode: string;
  city: string;
  country: string;
  isDefault: boolean;
};

function assertMock() {
  if (process.env.APP_ENV === "production" && !process.env.API_BASE_URL) {
    throw new Error("Mock account data must not be used in production.");
  }
}

export async function getAccount(): Promise<Account> {
  assertMock();
  return {
    name: "Demo Customer",
    email: "demo@example.com",
    phone: "+49 30 000000",
    locale: "de",
    isBusiness: false,
    isDemo: true,
  };
}

const ROUTES: [string, string, string, string, string][] = [
  ["DE", "Berlin", "FR", "Paris", "Jean Exemple"],
  ["DE", "Hamburg", "PL", "Warsaw", "Anna Przykład"],
  ["DE", "Munich", "IT", "Milan", "Marco Esempio"],
  ["DE", "Cologne", "NL", "Amsterdam", "Eva Voorbeeld"],
  ["DE", "Frankfurt", "ES", "Madrid", "Lucía Ejemplo"],
  ["DE", "Stuttgart", "AT", "Vienna", "Max Muster"],
];

const SHIPMENTS: ShipmentSummary[] = Array.from({ length: 23 }, (_, i) => {
  const [fromCountry, fromCity, toCountry, toCity, recipientName] = ROUTES[i % ROUTES.length];
  const state: TrackingState = i < 3 ? TRACKING_STATES[(i + 1) % 4] : i === 5 ? "exception" : "delivered";
  const id = `S${String(1000 + i)}`;
  return {
    id,
    trackingNumber: `DT${(0x5a17 * (i + 3)).toString(36).toUpperCase().padStart(8, "0")}`,
    createdAt: new Date(Date.UTC(2026, 10, 27) - i * 3 * 86400_000).toISOString(),
    state,
    fromCountry,
    fromCity,
    toCountry,
    toCity,
    recipientName,
    weightCategoryId: ["w2", "w5", "w10", "w20"][i % 4],
    serviceLevel: i % 5 === 0 ? "express" : "standard",
    totalMinor: 1490 + (i % 7) * 310,
  };
});

export async function getShipments(): Promise<ShipmentSummary[]> {
  assertMock();
  await new Promise((resolve) => setTimeout(resolve, 300));
  return SHIPMENTS;
}

export async function getShipment(id: string): Promise<ShipmentSummary | null> {
  assertMock();
  return SHIPMENTS.find((s) => s.id === id) ?? null;
}

export async function getInvoices(): Promise<Invoice[]> {
  assertMock();
  return SHIPMENTS.map((s, i) => ({
    id: `I${s.id}`,
    number: `DT-2026-${String(4100 - i).padStart(5, "0")}`,
    issuedAt: s.createdAt,
    totalMinor: s.totalMinor,
    status: i === 0 ? "open" : "paid",
    shipmentId: s.id,
  }));
}

export async function getAddresses(): Promise<SavedAddress[]> {
  assertMock();
  return [
    {
      id: "a1",
      label: "Office",
      name: "Demo Customer",
      company: "",
      street: "Musterstraße 1",
      postcode: "10115",
      city: "Berlin",
      country: "DE",
      isDefault: true,
    },
    {
      id: "a2",
      label: "Jean (Paris)",
      name: "Jean Exemple",
      company: "",
      street: "1 Rue de Rivoli",
      postcode: "75001",
      city: "Paris",
      country: "FR",
      isDefault: false,
    },
    {
      id: "a3",
      label: "Warehouse",
      name: "Anna Przykład",
      company: "Przykład Sp. z o.o.",
      street: "ul. Prosta 2",
      postcode: "00-850",
      city: "Warsaw",
      country: "PL",
      isDefault: false,
    },
  ];
}

/**
 * A payment method saved with the payment provider (PROJECT_BRIEF §4, Open Question 6).
 * We never hold card numbers or IBANs: the provider stores the method and returns a
 * reference plus display data (network, last 4 digits, expiry). `id` is that reference.
 */
export type SavedPaymentMethod = {
  id: string;
  type: "card" | "sepa" | "paypal";
  /** Card network, for cards only (visa, mastercard, amex …). */
  brand?: string;
  /** Last 4 digits of the card number or the IBAN. */
  last4?: string;
  /** Cards only. */
  expMonth?: number;
  expYear?: number;
  /** PayPal only: the account email as masked by the provider. */
  email?: string;
  holderName: string;
  isDefault: boolean;
  addedAt: string;
};

export async function getSavedPaymentMethods(): Promise<SavedPaymentMethod[]> {
  assertMock();
  // Demo set covers every state: default, expiring soon, expired, bank account.
  return [
    {
      id: "pm_demo_visa",
      type: "card",
      brand: "visa",
      last4: "4242",
      expMonth: 8,
      expYear: 2028,
      holderName: "Demo Customer",
      isDefault: true,
      addedAt: "2026-03-14T10:00:00.000Z",
    },
    {
      id: "pm_demo_mc",
      type: "card",
      brand: "mastercard",
      last4: "4444",
      expMonth: 12,
      expYear: 2026,
      holderName: "Demo Customer",
      isDefault: false,
      addedAt: "2025-12-02T10:00:00.000Z",
    },
    {
      id: "pm_demo_sepa",
      type: "sepa",
      last4: "3000",
      holderName: "Demo Customer",
      isDefault: false,
      addedAt: "2026-06-21T10:00:00.000Z",
    },
    {
      id: "pm_demo_amex",
      type: "card",
      brand: "amex",
      last4: "0005",
      expMonth: 9,
      expYear: 2026,
      holderName: "Demo Customer",
      isDefault: false,
      addedAt: "2024-09-30T10:00:00.000Z",
    },
  ];
}
