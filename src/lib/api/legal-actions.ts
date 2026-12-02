"use server";

import { z } from "zod";
import type { AuthState } from "./auth-actions";

/** Online withdrawal (Widerruf) form (MOCK). The backend sends a confirmation of receipt by email. */
export async function submitWithdrawal(_: AuthState, form: FormData): Promise<AuthState> {
  const values = {
    name: String(form.get("name") ?? ""),
    email: String(form.get("email") ?? ""),
    address: String(form.get("address") ?? ""),
    order: String(form.get("order") ?? ""),
    orderedOn: String(form.get("orderedOn") ?? ""),
  };
  const parsed = z
    .object({
      name: z.string().trim().min(2, "nameRequired"),
      email: z.string().trim().email("emailInvalid"),
      address: z.string().trim().min(5, "addressRequired"),
      order: z.string().trim().min(3, "orderRequired"),
      orderedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "dateRequired"),
    })
    .safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { status: "error", fieldErrors, values };
  }
  await new Promise((resolve) => setTimeout(resolve, 500));
  return { status: "success", values: { email: values.email } };
}
