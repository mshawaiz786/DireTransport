import "server-only";
import { cookies } from "next/headers";
import { getAccount, type Account } from "./account";

/**
 * Who is signed in. MOCK until the backend's auth session exists (PROJECT_BRIEF §4).
 *
 * Demo: the mock sign-in sets an httpOnly session cookie (strictly necessary for the
 * service the user asked for, so no consent needed, TDDDG §25(2)); logout deletes it.
 * The real backend replaces the cookie name and value with its own session.
 *
 * The portal still assumes the demo customer everywhere (no guard yet). The booking
 * flow uses this to tell guests from signed-in customers (saved payment methods).
 * Call it inside a <Suspense> boundary: it reads the request.
 */
export const DEMO_SESSION_COOKIE = "dt-demo-session";

export const demoSessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

export async function getSession(): Promise<Account | null> {
  const store = await cookies();
  if (store.get(DEMO_SESSION_COOKIE)?.value !== "customer") return null;
  return getAccount();
}
