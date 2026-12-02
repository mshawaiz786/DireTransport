import "server-only";

/**
 * Tracking domain: contract with the backend (PROJECT_BRIEF §5.1, §6.1).
 * MOCK data until the API exists (source depends on Open Question 1: own drivers or carrier APIs).
 */

export const TRACKING_STATES = ["booked", "picked_up", "in_transit", "out_for_delivery", "delivered"] as const;
export type TrackingState = (typeof TRACKING_STATES)[number] | "exception";

export type TrackingEvent = { state: TrackingState; at: string; location: string };

export type TrackingResult =
  | {
      number: string;
      status: "found";
      state: TrackingState;
      fromCountry: string;
      toCountry: string;
      estimatedDelivery?: string;
      events: TrackingEvent[]; // newest first
      isDemo: boolean;
    }
  | { number: string; status: "not_found" }
  | { number: string; status: "invalid" };

export const MAX_TRACKING_NUMBERS = 10;

/** Splits user input on commas, whitespace and new lines; upper-cases; removes duplicates. */
export function parseTrackingNumbers(input: string | string[] | undefined) {
  const raw = (Array.isArray(input) ? input.join(",") : (input ?? "")).toUpperCase();
  const all = [
    ...new Set(
      raw
        .split(/[\s,;]+/)
        .map((n) => n.trim())
        .filter(Boolean),
    ),
  ];
  return { numbers: all.slice(0, MAX_TRACKING_NUMBERS), truncated: all.length > MAX_TRACKING_NUMBERS };
}

const VALID = /^[A-Z]{2}[A-Z0-9]{6,20}$/;

function hash(value: string) {
  let h = 0;
  for (const char of value) h = (h * 31 + char.charCodeAt(0)) >>> 0;
  return h;
}

/** DEMO data, deterministic per number. Numbers containing "404" are "not found". */
export async function getTrackingResults(numbers: string[]): Promise<TrackingResult[]> {
  if (process.env.APP_ENV === "production" && !process.env.API_BASE_URL) {
    throw new Error("Mock tracking data must not be used in production.");
  }
  await new Promise((resolve) => setTimeout(resolve, 500)); // simulated latency
  const route: [string, string, string, string][] = [
    ["DE", "FR", "Berlin", "Paris"],
    ["DE", "PL", "Hamburg", "Warsaw"],
    ["DE", "IT", "Munich", "Milan"],
    ["DE", "NL", "Cologne", "Amsterdam"],
  ];
  const now = Date.now();
  return numbers.map((number): TrackingResult => {
    if (!VALID.test(number)) return { number, status: "invalid" };
    if (number.includes("404")) return { number, status: "not_found" };
    const h = hash(number);
    const exception = h % 7 === 0;
    const reached = exception ? 2 : h % TRACKING_STATES.length;
    const [fromCountry, toCountry, fromCity, toCity] = route[h % route.length];
    const events: TrackingEvent[] = TRACKING_STATES.slice(0, reached + 1).map((state, i) => ({
      state,
      at: new Date(now - (reached - i) * 9 * 3600_000).toISOString(),
      location: i < 2 ? fromCity : i < 3 ? "Hub" : toCity,
    }));
    if (exception) events.push({ state: "exception", at: new Date(now).toISOString(), location: toCity });
    const state: TrackingState = exception ? "exception" : TRACKING_STATES[reached];
    return {
      number,
      status: "found",
      state,
      fromCountry,
      toCountry,
      estimatedDelivery: state === "delivered" ? undefined : new Date(now + 2 * 86400_000).toISOString(),
      events: events.reverse(),
      isDemo: true,
    };
  });
}
