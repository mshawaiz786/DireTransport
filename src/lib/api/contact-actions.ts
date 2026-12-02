"use server";

import { z } from "zod";
import type { AuthState } from "./auth-actions";

/** Contact / business enquiry form (MOCK). Bot protection: Friendly Captcha via the backend (PROJECT_BRIEF §16). */
export async function sendContactMessage(_: AuthState, form: FormData): Promise<AuthState> {
  const values = {
    name: String(form.get("name") ?? ""),
    email: String(form.get("email") ?? ""),
    topic: String(form.get("topic") ?? ""),
    trackingNumber: String(form.get("trackingNumber") ?? ""),
    company: String(form.get("company") ?? ""),
    message: String(form.get("message") ?? ""),
  };
  const parsed = z
    .object({
      name: z.string().trim().min(2, "nameRequired"),
      email: z.string().trim().email("emailInvalid"),
      topic: z.string().min(1, "topicRequired"),
      message: z.string().trim().min(10, "messageTooShort").max(5000, "tooLong"),
    })
    .safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
    return { status: "error", fieldErrors, values };
  }
  // Honeypot: real users never fill the hidden "website" field.
  if (form.get("website")) return { status: "success", message: "sent" };
  await new Promise((resolve) => setTimeout(resolve, 600));
  return { status: "success", message: "sent", values: { email: values.email } };
}
