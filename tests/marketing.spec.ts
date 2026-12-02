import { expect, test } from "@playwright/test";

/** Marketing and help pages (Phase 8). */

const PAGES = [
  "/en/services",
  "/en/services/parcels",
  "/en/pricing",
  "/en/business",
  "/en/about",
  "/en/contact",
  "/en/faq",
  "/en/packing-guide",
  "/en/prohibited-items",
  "/en/insurance",
];

for (const path of PAGES) {
  test(`${path} renders with exactly one h1`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", new RegExp(`${path}$`));
  });
}

test("unknown service slug shows the not-found page (noindex)", async ({ page }) => {
  // Cache Components streams unknown dynamic params, so the status is 200; the page is not-found + noindex.
  await page.goto("/en/services/teleportation");
  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("FAQ page has FAQPage structured data", async ({ page }) => {
  await page.goto("/en/faq");
  const json = await page.locator('script[type="application/ld+json"]').first().textContent();
  expect(JSON.parse(json ?? "{}")["@type"]).toBe("FAQPage");
});

test("pricing table lists every weight bracket", async ({ page }) => {
  await page.goto("/en/pricing");
  await expect(page.getByRole("table").locator("tbody tr")).toHaveCount(5);
});

test("contact form: error summary, then success message", async ({ page }) => {
  await page.goto("/en/contact");
  await page.waitForFunction(() => {
    const el = document.querySelector("#contact-name");
    return !!el && Object.keys(el).some((k) => k.startsWith("__reactProps"));
  });
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Please correct the following:")).toBeVisible();
  await expect(page.getByText("Enter your name.").first()).toBeVisible();
  await page.getByLabel("Full name").fill("Anna Example");
  await page.getByLabel("Email").fill("anna@example.com");
  await page.getByLabel("Topic").selectOption("tracking");
  await page.getByLabel("Your message").fill("Where is my parcel, please?");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Message sent")).toBeVisible();
  await expect(page.getByText("We'll reply to anna@example.com", { exact: false })).toBeVisible();
});
