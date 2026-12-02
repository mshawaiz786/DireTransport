import { siteConfig } from "@/config/site";

/**
 * Verified reviews (DESIGN_GUIDELINES §10.12). OFF until a verified review provider
 * is connected (Open Question 14). Fake or hand-written reviews are illegal (UWG, EU Omnibus).
 * When enabled: dark section, review cards from the provider's API, provider name and
 * how reviews are verified, carousel with Previous/Next buttons.
 */
export async function Testimonials() {
  if (!siteConfig.features.reviews) return null;
  // Implemented together with the review provider integration.
  return null;
}
