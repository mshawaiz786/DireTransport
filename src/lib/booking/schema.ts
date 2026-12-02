import { z } from "zod";
import { isValidPostcode, needsCustoms } from "./postcodes";

/**
 * Booking data and validation, shared by the browser (instant feedback) and
 * the server (authoritative check). Error messages are translation KEYS from
 * `BookingFlow.errors.*`, so the UI shows them in the user's language.
 */

export const addressSchema = z.object({
  name: z.string().trim().min(2, "nameRequired").max(80, "tooLong"),
  company: z.string().trim().max(80, "tooLong").optional().default(""),
  street: z.string().trim().min(3, "streetRequired").max(120, "tooLong"),
  postcode: z.string().trim().min(1, "postcodeRequired"),
  city: z.string().trim().min(2, "cityRequired").max(80, "tooLong"),
  country: z.string().length(2, "countryRequired"),
  phone: z.string().trim().max(30, "tooLong").optional().default(""),
});
export type Address = z.infer<typeof addressSchema>;

/**
 * Cross-field checks normally stop when any field already failed, so their errors
 * (billing address, customs, company) would only show on a second submit.
 * Run them whenever the input is an object, so the error summary lists everything at once.
 */
const RUN_WITH_FIELD_ERRORS = {
  when: (payload: { value: unknown }) => typeof payload.value === "object" && payload.value !== null,
};

const withPostcodeCheck = <T extends z.ZodType<Address>>(schema: T) =>
  schema.superRefine((address, ctx) => {
    if (typeof address.postcode !== "string" || typeof address.country !== "string") return;
    if (address.postcode && !isValidPostcode(address.country, address.postcode)) {
      ctx.addIssue({ code: "custom", path: ["postcode"], message: "postcodeInvalid" });
    }
  }, RUN_WITH_FIELD_ERRORS);

/** Step 1: what and where. */
export const quoteStepSchema = z
  .object({
    fromCountry: z.string().length(2, "countryRequired"),
    fromPostcode: z.string().trim().min(1, "postcodeRequired"),
    toCountry: z.string().length(2, "countryRequired"),
    toPostcode: z.string().trim().min(1, "postcodeRequired"),
    weightMode: z.enum(["category", "exact"]),
    weightCategoryId: z.string().optional().default(""),
    exactWeightKg: z.coerce.number().optional(),
    lengthCm: z.coerce.number().optional(),
    widthCm: z.coerce.number().optional(),
    heightCm: z.coerce.number().optional(),
    serviceLevel: z.enum(["standard", "express"]),
  })
  .superRefine((data, ctx) => {
    if (data.fromPostcode && !isValidPostcode(data.fromCountry, data.fromPostcode)) {
      ctx.addIssue({ code: "custom", path: ["fromPostcode"], message: "postcodeInvalid" });
    }
    if (data.toPostcode && !isValidPostcode(data.toCountry, data.toPostcode)) {
      ctx.addIssue({ code: "custom", path: ["toPostcode"], message: "postcodeInvalid" });
    }
    if (data.weightMode === "category" && !data.weightCategoryId) {
      ctx.addIssue({ code: "custom", path: ["weightCategoryId"], message: "weightRequired" });
    }
    if (data.weightMode === "exact") {
      for (const key of ["exactWeightKg", "lengthCm", "widthCm", "heightCm"] as const) {
        const value = data[key];
        if (!value || value <= 0) ctx.addIssue({ code: "custom", path: [key], message: "positiveNumber" });
      }
    }
  });
export type QuoteStep = z.infer<typeof quoteStepSchema>;

/** Step 2: addresses, pickup, contents, contact, business. */
export const detailsStepSchema = z
  .object({
    sender: withPostcodeCheck(addressSchema),
    recipient: withPostcodeCheck(addressSchema),
    pickupDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "dateRequired"),
    pickupSlot: z.string().min(1, "slotRequired"),
    contents: z.string().trim().min(3, "contentsRequired").max(200, "tooLong"),
    declaredValue: z.coerce.number({ message: "valueRequired" }).min(1, "valueRequired").max(100000, "valueTooHigh"),
    extraInsurance: z.boolean().default(false),
    customsTariffCode: z.string().trim().optional().default(""),
    customsReason: z.string().optional().default(""),
    email: z.string().trim().email("emailInvalid"),
    phone: z.string().trim().min(6, "phoneRequired").max(30, "tooLong"),
    isBusiness: z.boolean().default(false),
    companyName: z.string().trim().optional().default(""),
    vatId: z.string().trim().optional().default(""),
    poReference: z.string().trim().max(50, "tooLong").optional().default(""),
    leitwegId: z.string().trim().max(50, "tooLong").optional().default(""),
    billingSameAsSender: z.boolean().default(true),
    billing: addressSchema.partial().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.isBusiness) {
      if (!data.companyName) ctx.addIssue({ code: "custom", path: ["companyName"], message: "companyRequired" });
      if (
        typeof data.vatId === "string" &&
        data.vatId &&
        !/^[A-Z]{2}[A-Z0-9+*]{2,13}$/i.test(data.vatId.replace(/\s/g, ""))
      ) {
        ctx.addIssue({ code: "custom", path: ["vatId"], message: "vatIdInvalid" });
      }
    }
    if (data.sender?.country && needsCustoms(data.sender.country, data.recipient?.country ?? "")) {
      if (!data.customsReason)
        ctx.addIssue({ code: "custom", path: ["customsReason"], message: "customsReasonRequired" });
    }
    if (!data.billingSameAsSender) {
      // An untouched billing form is `undefined`: validate it as empty so each field gets its own error.
      const result = withPostcodeCheck(addressSchema).safeParse({
        name: "",
        street: "",
        postcode: "",
        city: "",
        country: "",
        ...data.billing,
      });
      if (!result.success) {
        for (const issue of result.error.issues) {
          ctx.addIssue({ code: "custom", path: ["billing", ...issue.path], message: issue.message });
        }
      }
    }
  }, RUN_WITH_FIELD_ERRORS);
export type DetailsStep = z.infer<typeof detailsStepSchema>;

/** Step 3: legal confirmations. */
export const paymentStepSchema = z.object({
  paymentMethod: z.string().min(1, "paymentMethodRequired"),
  earlyStartConsent: z.literal(true, { message: "earlyStartRequired" }),
  newsletter: z.boolean().default(false),
  /** Signed-in customers only: keep a new card / SEPA mandate with the payment provider. Never pre-ticked. */
  savePaymentMethod: z.boolean().default(false),
});
export type PaymentStep = z.infer<typeof paymentStepSchema>;

export type BookingDraft = {
  quote?: QuoteStep;
  details?: DetailsStep;
};

/** Flattens zod issues into { "sender.postcode": "postcodeInvalid" } (first issue per field). */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}
