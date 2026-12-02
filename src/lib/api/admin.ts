import "server-only";
import { getShipments, type ShipmentSummary } from "./account";
import { getQuoteOptions } from "./quote";

/**
 * Admin domain (PROJECT_BRIEF §7). MOCK until the backend exists. Roles: Owner, Admin,
 * Operations, Support, Finance (least privilege; every action audit-logged by the backend).
 */

export type Role = "owner" | "admin" | "operations" | "support" | "finance";

export type Customer = {
  id: string;
  name: string;
  email: string;
  type: "private" | "business";
  orders: number;
  spentMinor: number;
  blocked: boolean;
  createdAt: string;
};

export type StaffUser = { id: string; name: string; email: string; role: Role; lastActive: string };

export type AuditEvent = { id: string; at: string; actor: string; action: string; target: string };

export type Surcharge = {
  id: "express" | "remote" | "fuel" | "insurance" | "saturday" | "oversize";
  type: "percent" | "fixed";
  value: number;
  active: boolean;
};

export type WeightBracket = { id: string; maxKg: number; basePriceMinor: number };

function assertMock() {
  if (process.env.APP_ENV === "production" && !process.env.API_BASE_URL) {
    throw new Error("Mock admin data must not be used in production.");
  }
}

export async function getOrders(): Promise<(ShipmentSummary & { customerId: string; customerName: string })[]> {
  assertMock();
  const shipments = await getShipments();
  const names = ["Demo Customer", "Beispiel GmbH", "Anna Muster", "Example Ltd", "Max Mustermann"];
  return shipments.map((s, i) => ({ ...s, customerId: `C${100 + (i % 5)}`, customerName: names[i % 5] }));
}

export async function getCustomers(): Promise<Customer[]> {
  assertMock();
  const orders = await getOrders();
  return ["Demo Customer", "Beispiel GmbH", "Anna Muster", "Example Ltd", "Max Mustermann"].map((name, i) => {
    const mine = orders.filter((o) => o.customerId === `C${100 + i}`);
    return {
      id: `C${100 + i}`,
      name,
      email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
      type: name.includes("GmbH") || name.includes("Ltd") ? "business" : "private",
      orders: mine.length,
      spentMinor: mine.reduce((sum, o) => sum + o.totalMinor, 0),
      blocked: i === 4,
      createdAt: new Date(Date.UTC(2026, 6 + i, 3)).toISOString(),
    };
  });
}

export async function getStaff(): Promise<StaffUser[]> {
  assertMock();
  return [
    {
      id: "u1",
      name: "Account Owner",
      email: "owner@example.com",
      role: "owner",
      lastActive: "2026-11-28T08:12:00Z",
    },
    { id: "u2", name: "Ops Example", email: "ops@example.com", role: "operations", lastActive: "2026-11-27T16:40:00Z" },
    {
      id: "u3",
      name: "Support Example",
      email: "support@example.com",
      role: "support",
      lastActive: "2026-11-26T10:05:00Z",
    },
    {
      id: "u4",
      name: "Finance Example",
      email: "finance@example.com",
      role: "finance",
      lastActive: "2026-11-20T09:30:00Z",
    },
  ];
}

export async function getAuditLog(): Promise<AuditEvent[]> {
  assertMock();
  const actions = [
    "order.status_updated",
    "pricing.bracket_changed",
    "customer.blocked",
    "settings.app_switch_changed",
    "invoice.credit_note_created",
    "user.invited",
  ];
  return Array.from({ length: 18 }, (_, i) => ({
    id: `e${i}`,
    at: new Date(Date.UTC(2026, 10, 28, 9) - i * 5.5 * 3600_000).toISOString(),
    actor: ["owner@example.com", "ops@example.com", "finance@example.com"][i % 3],
    action: actions[i % actions.length],
    target: i % 2 ? `S${1000 + i}` : `C${100 + (i % 5)}`,
  }));
}

export async function getPricing(): Promise<{
  brackets: WeightBracket[];
  surcharges: Surcharge[];
  vatRatePercent: number;
  isDemo: boolean;
}> {
  assertMock();
  const { weightCategories } = await getQuoteOptions();
  return {
    brackets: weightCategories.map((w) => ({
      id: w.id,
      maxKg: w.maxKg,
      basePriceMinor: 690 + Math.round(w.maxKg * 45),
    })),
    surcharges: [
      { id: "express", type: "percent", value: 60, active: true },
      { id: "remote", type: "fixed", value: 500, active: true },
      { id: "fuel", type: "percent", value: 0, active: false },
      { id: "insurance", type: "fixed", value: 490, active: true },
      { id: "saturday", type: "fixed", value: 1200, active: false },
      { id: "oversize", type: "fixed", value: 1500, active: false },
    ],
    vatRatePercent: 19,
    isDemo: true,
  };
}
