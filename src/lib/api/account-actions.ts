"use server";

import { z } from "zod";
import type { SavedPaymentMethod } from "./account";
import type { AuthState } from "./auth-actions";

/** Portal mutations (MOCK). Messages are translation keys from `Portal.*`. */

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const errorsOf = (error: z.ZodError) =>
  Object.fromEntries(error.issues.map((issue) => [String(issue.path[0]), issue.message]));

export async function saveProfile(_: AuthState, form: FormData): Promise<AuthState> {
  const values = { name: String(form.get("name") ?? ""), phone: String(form.get("phone") ?? "") };
  const parsed = z
    .object({ name: z.string().trim().min(2, "nameRequired"), phone: z.string().trim().max(30, "tooLong") })
    .safeParse(values);
  if (!parsed.success) return { status: "error", fieldErrors: errorsOf(parsed.error), values };
  await pause(400);
  return { status: "success", message: "profileSaved", values };
}

export async function changePassword(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = z
    .object({ current: z.string().min(1, "passwordRequired"), next: z.string().min(12, "passwordTooShort") })
    .safeParse({ current: form.get("current"), next: form.get("next") });
  if (!parsed.success) return { status: "error", fieldErrors: errorsOf(parsed.error) };
  await pause(400);
  if (parsed.data.current === "wrong-password") return { status: "error", fieldErrors: { current: "currentWrong" } };
  return { status: "success", message: "passwordChanged" };
}

export async function requestDataExport(): Promise<{ ok: boolean }> {
  await pause(500);
  return { ok: true };
}

export async function deleteAccount(): Promise<{ ok: boolean }> {
  await pause(700);
  return { ok: true };
}

/*
 * Saved payment methods (MOCK). In production:
 * - add: the browser confirms the provider's setup flow (e.g. a SetupIntent / mandate) in the
 *   provider's own embedded form; only the resulting reference reaches our backend.
 * - set default / remove: our backend updates the provider's customer record.
 * The backend checks every id belongs to the signed-in customer.
 */

const paymentMethodId = z.string().regex(/^pm_[\w-]{1,64}$/);

export async function setDefaultPaymentMethod(id: string): Promise<{ ok: boolean }> {
  if (!paymentMethodId.safeParse(id).success) return { ok: false };
  await pause(400);
  return { ok: true };
}

export async function removePaymentMethod(id: string): Promise<{ ok: boolean }> {
  if (!paymentMethodId.safeParse(id).success) return { ok: false };
  await pause(500);
  return { ok: true };
}

export async function addPaymentMethod(input: {
  type: unknown;
  makeDefault: unknown;
}): Promise<{ ok: true; method: SavedPaymentMethod } | { ok: false }> {
  const parsed = z.object({ type: z.enum(["card", "sepa"]), makeDefault: z.boolean() }).safeParse(input);
  if (!parsed.success) return { ok: false };
  await pause(700);
  // DEMO: the provider would return the real method; this one is made up for the demo.
  const id = `pm_demo_${Math.random().toString(36).slice(2, 10)}`;
  const nextYear = new Date().getFullYear() + 3;
  return {
    ok: true,
    method:
      parsed.data.type === "card"
        ? {
            id,
            type: "card",
            brand: "visa",
            last4: "1881",
            expMonth: 4,
            expYear: nextYear,
            holderName: "Demo Customer",
            isDefault: parsed.data.makeDefault,
            addedAt: new Date().toISOString(),
          }
        : {
            id,
            type: "sepa",
            last4: "0130",
            holderName: "Demo Customer",
            isDefault: parsed.data.makeDefault,
            addedAt: new Date().toISOString(),
          },
  };
}
