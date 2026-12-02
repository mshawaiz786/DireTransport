"use server";

import { getQuote, quoteRequestSchema, type Quote } from "./quote";

export type QuoteActionResult = Quote | { status: "error" };

/**
 * Server Action used by the booking widget for live prices. Runs on our own
 * domain (no third-party request, CSP stays "self"); the backend URL never
 * reaches the browser. Input is validated on the server.
 */
export async function fetchQuote(input: unknown): Promise<QuoteActionResult> {
  const parsed = quoteRequestSchema.safeParse(input);
  if (!parsed.success) return { status: "error" };
  try {
    return await getQuote(parsed.data);
  } catch {
    return { status: "error" };
  }
}
