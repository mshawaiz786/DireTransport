"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { DEMO_SESSION_COOKIE, demoSessionCookieOptions } from "./session";

/**
 * Authentication actions (PROJECT_BRIEF §6.2). MOCK until the backend's auth
 * (Auth.js / Better Auth) exists. Rules that stay when the real backend arrives:
 * - Never reveal whether an email has an account (same response either way).
 * - Allow paste and password managers; no puzzles (WCAG 3.3.8).
 * - Rate limiting and secure sessions are the backend's job.
 * Messages are translation keys (Auth.errors.*).
 */

export type AuthState = {
  status: "idle" | "error" | "success";
  /** Form-level message key, e.g. "invalidCredentials". */
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Echo of non-secret inputs so the form keeps them after a server round-trip. */
  values?: Record<string, string>;
  redirectTo?: string;
};

const email = z.string().trim().email("emailInvalid");
const password = z.string().min(12, "passwordTooShort").max(200, "tooLong");

function errorsOf(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0])] ??= issue.message;
  return out;
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const values = { email: String(form.get("email") ?? "") };
  const parsed = z.object({ email, password: z.string().min(1, "passwordRequired") }).safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });
  if (!parsed.success) return { status: "error", fieldErrors: errorsOf(parsed.error), values };
  await pause(500);
  // DEMO: "wrong-password" fails, "+2fa" in the email triggers two-factor.
  if (parsed.data.password === "wrong-password") return { status: "error", message: "invalidCredentials", values };
  if (parsed.data.email.includes("+2fa")) return { status: "success", redirectTo: "/login/verify" };
  await startDemoSession();
  return { status: "success", redirectTo: "/account" };
}

export async function requestMagicLink(_: AuthState, form: FormData): Promise<AuthState> {
  const values = { email: String(form.get("email") ?? "") };
  const parsed = z.object({ email }).safeParse({ email: form.get("email") });
  if (!parsed.success) return { status: "error", fieldErrors: errorsOf(parsed.error), values };
  await pause(500);
  return { status: "success", redirectTo: `/login/check-email?email=${encodeURIComponent(parsed.data.email)}` };
}

export async function register(_: AuthState, form: FormData): Promise<AuthState> {
  const values = { name: String(form.get("name") ?? ""), email: String(form.get("email") ?? "") };
  const parsed = z
    .object({ name: z.string().trim().min(2, "nameRequired"), email, password })
    .safeParse({ name: form.get("name"), email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { status: "error", fieldErrors: errorsOf(parsed.error), values };
  await pause(600);
  // Same outcome whether or not the email already exists (the owner gets an email instead).
  return {
    status: "success",
    redirectTo: `/login/check-email?email=${encodeURIComponent(parsed.data.email)}&reason=verify`,
  };
}

export async function requestPasswordReset(_: AuthState, form: FormData): Promise<AuthState> {
  const values = { email: String(form.get("email") ?? "") };
  const parsed = z.object({ email }).safeParse({ email: form.get("email") });
  if (!parsed.success) return { status: "error", fieldErrors: errorsOf(parsed.error), values };
  await pause(500);
  return { status: "success", message: "resetSent", values };
}

export async function setNewPassword(_: AuthState, form: FormData): Promise<AuthState> {
  const parsed = z
    .object({ token: z.string().min(1, "tokenInvalid"), password, confirm: z.string() })
    .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "passwordsDontMatch" })
    .safeParse({ token: form.get("token"), password: form.get("password"), confirm: form.get("confirm") });
  if (!parsed.success) {
    const fieldErrors = errorsOf(parsed.error);
    return { status: "error", fieldErrors, message: fieldErrors.token };
  }
  await pause(500);
  // DEMO: token "expired" simulates an expired link.
  if (parsed.data.token === "expired") return { status: "error", message: "tokenExpired" };
  return { status: "success", message: "passwordSet" };
}

export async function verifyCode(_: AuthState, form: FormData): Promise<AuthState> {
  const code = String(form.get("code") ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(code)) return { status: "error", fieldErrors: { code: "codeFormat" } };
  await pause(400);
  // DEMO: "000000" is wrong.
  if (code === "000000") return { status: "error", fieldErrors: { code: "codeInvalid" } };
  await startDemoSession();
  return { status: "success", redirectTo: "/account" };
}

/** DEMO session (see src/lib/api/session.ts). The backend sets its own session cookie. */
async function startDemoSession() {
  (await cookies()).set(DEMO_SESSION_COOKIE, "customer", demoSessionCookieOptions);
}

/** Log out: ends the session, then shows the login page in the user's language. */
export async function signOut(form: FormData): Promise<void> {
  (await cookies()).delete(DEMO_SESSION_COOKIE);
  const raw = String(form.get("locale") ?? "");
  const locale = routing.locales.find((l) => l === raw) ?? routing.defaultLocale;
  redirect({ href: "/login", locale });
}
