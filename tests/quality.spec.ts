import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Quality gates (PROJECT_BRIEF §17):
 * - axe (WCAG 2.2 AA rules) on key pages, light and dark theme
 * - zero requests to other domains (no third parties before or without consent)
 */

const KEY_PAGES = [
  "/en",
  "/de/book?from=DE&to=FR&weight=w5",
  "/en/tracking?numbers=DT1A2B3C4D,DT404AAAAA",
  "/en/login",
  "/en/account",
  "/en/account/shipments",
  "/en/account/payment-methods",
  "/en/admin/pricing",
  "/de/services/parcels",
  "/en/pricing",
  "/en/faq",
  "/en/contact",
  "/de/destinations/pl",
  "/en/cancellation-policy",
  "/en/this-page-does-not-exist",
];

/**
 * Accepted exception (client decision, Open Question 22 / DECISIONS 2026-11-29): the primary orange
 * #F05A28 stays on buttons, links and small text although it is below 4.5:1. A contrast failure is
 * ignored only when one of its two colours is that orange (or its hover shades) AND the ratio is
 * still at least 3:1. Every other contrast failure, and any orange pairing under 3:1, still fails.
 */
const BRAND_ORANGES = ["#f05a28", "#d94a1c", "#ff6f3d"];
type ContrastData = { fgColor?: string; bgColor?: string; contrastRatio?: number };
function isAcceptedBrandOrange(node: { any: { data: unknown }[] }) {
  const data = node.any.find((check) => check.data && typeof check.data === "object")?.data as ContrastData | undefined;
  if (!data?.fgColor || !data.bgColor || data.contrastRatio === undefined) return false;
  const colors = [data.fgColor, data.bgColor].map((c) => c.toLowerCase());
  return colors.some((c) => BRAND_ORANGES.includes(c)) && data.contrastRatio >= 3;
}

for (const scheme of ["light", "dark"] as const) {
  for (const path of KEY_PAGES) {
    test(`axe (${scheme}): ${path}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        // Placeholder images use a decorative tint; real images replace them.
        .exclude("[data-placeholder]")
        // Pure decoration (WCAG 1.4.3 exception), already aria-hidden: the faded footer wordmark.
        .exclude("[data-decorative]")
        .analyze();
      const violations = results.violations
        .map((v) => (v.id === "color-contrast" ? { ...v, nodes: v.nodes.filter((n) => !isAcceptedBrandOrange(n)) } : v))
        .filter((v) => v.nodes.length > 0);
      const summary = violations.map(
        (v) =>
          `${v.id}: ${v.nodes
            .map((n) => n.target.join(" "))
            .slice(0, 3)
            .join(", ")}`,
      );
      expect(summary).toEqual([]);
    });
  }
}

for (const path of [
  "/en",
  "/de/book?to=FR&weight=w2",
  "/en/tracking?numbers=DT1A2B3C4D",
  "/en/contact",
  "/en/account",
]) {
  test(`no third-party requests: ${path}`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const external: string[] = [];
    page.on("request", (request) => {
      const url = request.url();
      if (!url.startsWith(origin) && !url.startsWith("data:") && !url.startsWith("blob:")) external.push(url);
    });
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    // Interact a little so lazy code paths load too.
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(500);
    expect(external).toEqual([]);
  });
}
