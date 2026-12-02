import "server-only";
import { cacheLife } from "next/cache";
import { z } from "zod";

/**
 * Quote (instant price) domain. Contract between the frontend and the backend
 * pricing engine (PROJECT_BRIEF §5.2, §7). Until the backend exists, these
 * functions return MOCK data with `isDemo: true`, which the UI labels clearly.
 * Mock data is refused in production builds (see assertMockAllowed).
 */

export type ServiceLevel = "standard" | "express";

export type WeightCategory = {
  id: string;
  /** Upper limit in kg, e.g. 2 → "up to 2 kg". */
  maxKg: number;
};

export type QuoteOptions = {
  /** ISO 3166-1 alpha-2 codes of countries that can be selected. */
  countries: string[];
  weightCategories: WeightCategory[];
  serviceLevels: ServiceLevel[];
  isDemo: boolean;
};

export const quoteRequestSchema = z.object({
  fromCountry: z.string().length(2),
  toCountry: z.string().length(2),
  weightCategoryId: z.string().min(1),
  serviceLevel: z.enum(["standard", "express"]),
});
export type QuoteRequest = z.infer<typeof quoteRequestSchema>;

export type Quote =
  | {
      status: "ok";
      /** Final consumer price incl. VAT, in minor units (cents). */
      amountMinor: number;
      currency: "EUR";
      vatIncluded: true;
      isDemo: boolean;
    }
  | { status: "unavailable" };

// ---------------------------------------------------------------------------
// Mock implementation. Replace the bodies with apiFetch() calls when the API exists.
// ---------------------------------------------------------------------------

/** PROVISIONAL (Open Question 3): EU-27. The real list comes from the admin's enabled countries. */
const MOCK_COUNTRIES = [
  "AT",
  "BE",
  "BG",
  "HR",
  "CY",
  "CZ",
  "DK",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "HU",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PL",
  "PT",
  "RO",
  "SK",
  "SI",
  "ES",
  "SE",
];

/** PROVISIONAL (Open Question 5): example brackets from PROJECT_BRIEF §5.2. */
const MOCK_WEIGHTS: WeightCategory[] = [
  { id: "w2", maxKg: 2 },
  { id: "w5", maxKg: 5 },
  { id: "w10", maxKg: 10 },
  { id: "w20", maxKg: 20 },
  { id: "w31", maxKg: 31.5 },
];

function assertMockAllowed() {
  if (process.env.APP_ENV === "production" && !process.env.API_BASE_URL) {
    throw new Error("Mock quote data must not be used in production. Set API_BASE_URL.");
  }
}

export async function getQuoteOptions(): Promise<QuoteOptions> {
  assertMockAllowed();
  return {
    countries: MOCK_COUNTRIES,
    weightCategories: MOCK_WEIGHTS,
    serviceLevels: ["standard", "express"], // PROVISIONAL (Open Question 4)
    isDemo: true,
  };
}

export async function getQuote(request: QuoteRequest): Promise<Quote> {
  assertMockAllowed();
  const weight = MOCK_WEIGHTS.find((w) => w.id === request.weightCategoryId);
  if (!weight || !MOCK_COUNTRIES.includes(request.fromCountry) || !MOCK_COUNTRIES.includes(request.toCountry)) {
    return { status: "unavailable" };
  }
  // Simulated network latency so loading states are visible during development.
  await new Promise((resolve) => setTimeout(resolve, 350));

  // DEMO FORMULA ONLY. Not a real price. Rendered with a demo notice.
  const crossBorder = request.fromCountry !== request.toCountry;
  let cents = 690 + Math.round(weight.maxKg * 45) + (crossBorder ? 800 : 0);
  if (request.serviceLevel === "express") cents = Math.round(cents * 1.6);
  return {
    status: "ok",
    amountMinor: Math.ceil(cents / 10) * 10 - 1,
    currency: "EUR",
    vatIncluded: true,
    isDemo: true,
  };
}

export type PriceTableRow = { weight: WeightCategory; domesticMinor: number | null; euMinor: number | null };

/**
 * "Prices from" table for the public pricing page. Cached (hourly) so the page stays
 * statically prerendered; the admin's price changes invalidate it via the backend later.
 */
export async function getPriceTable(): Promise<{ rows: PriceTableRow[]; isDemo: boolean }> {
  "use cache";
  cacheLife("hours");
  const options = await getQuoteOptions();
  const rows = await Promise.all(
    options.weightCategories.map(async (weight) => {
      const [domestic, eu] = await Promise.all([
        getQuote({ fromCountry: "DE", toCountry: "DE", weightCategoryId: weight.id, serviceLevel: "standard" }),
        getQuote({ fromCountry: "DE", toCountry: "FR", weightCategoryId: weight.id, serviceLevel: "standard" }),
      ]);
      return {
        weight,
        domesticMinor: domestic.status === "ok" ? domestic.amountMinor : null,
        euMinor: eu.status === "ok" ? eu.amountMinor : null,
      };
    }),
  );
  return { rows, isDemo: options.isDemo };
}

/** Prices for one route by weight (cached). Used by SEO route and country pages. */
export async function getRoutePrices(fromCountry: string, toCountry: string) {
  "use cache";
  cacheLife("hours");
  const options = await getQuoteOptions();
  const rows = await Promise.all(
    options.weightCategories.map(async (weight) => {
      const [standard, express] = await Promise.all([
        getQuote({ fromCountry, toCountry, weightCategoryId: weight.id, serviceLevel: "standard" }),
        getQuote({ fromCountry, toCountry, weightCategoryId: weight.id, serviceLevel: "express" }),
      ]);
      return {
        weight,
        standardMinor: standard.status === "ok" ? standard.amountMinor : null,
        expressMinor: express.status === "ok" ? express.amountMinor : null,
      };
    }),
  );
  return { rows, isDemo: options.isDemo };
}

/** Countries that get SEO country/route pages (enabled destinations). Cached. */
export async function getDestinations() {
  "use cache";
  cacheLife("hours");
  const { countries } = await getQuoteOptions();
  return countries;
}
