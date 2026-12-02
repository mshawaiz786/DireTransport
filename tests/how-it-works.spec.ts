import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Home "How it works": four static step cards with product graphics (DESIGN_GUIDELINES §10.19). */

test("four steps in order, each with a heading and text", async ({ page }) => {
  await page.goto("/en");
  const section = page.locator("#how-it-works");
  await expect(section.getByRole("heading", { level: 2, name: "A Parcel's Journey Across Europe" })).toBeVisible();
  const steps = section.locator("ol > li");
  await expect(steps).toHaveCount(4);
  for (const [i, title] of ["Get Your Price", "We Pick It Up", "Track It Live", "Delivered"].entries()) {
    await expect(steps.nth(i).getByRole("heading", { level: 3, name: title })).toBeVisible();
  }
  // The graphics are decorative: hidden from assistive technology.
  await expect(steps.first().locator('[aria-hidden="true"]').first()).toBeAttached();
});

test("Get your price jumps to the booking card and focuses its first field", async ({ page }) => {
  await page.goto("/en");
  const cta = page.locator("#how-it-works").getByRole("link", { name: "Get your price" });
  await expect(cta).toHaveAttribute("href", "#booking-widget");
  await cta.click();
  await expect(page.locator("#booking-widget :focus")).toHaveCount(1);
});

test("no accessibility violations in the section (light and dark)", async ({ page }) => {
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    await page.goto("/en");
    // Step illustrations are pure decoration (aria-hidden, data-decorative), as in quality.spec.ts.
    const results = await new AxeBuilder({ page }).include("#how-it-works").exclude("[data-decorative]").analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  }
});

test("stays within the screen at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/en");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
