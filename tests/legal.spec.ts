import { expect, test } from "@playwright/test";

/** Legal and system pages (Phase 10). */

for (const path of [
  "/de/legal-notice",
  "/en/privacy",
  "/en/terms",
  "/en/cancellation-policy",
  "/en/accessibility",
  "/en/cookie-settings",
]) {
  test(`${path}: one h1, table of contents, canonical`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("navigation", { name: /Contents|Inhalt/ })).toBeVisible();
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", new RegExp(`${path}$`));
  });
}

test("cookie settings lists the real browser storage", async ({ page }) => {
  await page.goto("/en/cookie-settings");
  const table = page.getByRole("table", { name: "Browser storage used by this website" });
  await expect(table.getByText("dt-booking-draft")).toBeVisible();
  await expect(table.getByText("dt-theme")).toBeVisible();
});

test("withdrawal form validates and confirms", async ({ page }) => {
  await page.goto("/en/cancellation-policy");
  await page.waitForFunction(() => {
    const el = document.querySelector("#w-name");
    return !!el && Object.keys(el).some((k) => k.startsWith("__reactProps"));
  });
  await page.getByRole("button", { name: "Send withdrawal" }).click();
  await expect(page.getByText("Enter the booking or tracking number.")).toBeVisible();
  await page.getByLabel("Full name").fill("Anna Example");
  await page.getByLabel("Email").fill("anna@example.com");
  await page.getByLabel("Address").fill("Musterstraße 1, 10115 Berlin");
  await page.getByLabel("Booking or tracking number").fill("DT00001HDX");
  await page.getByLabel("Booked on").fill("2026-11-20");
  await page.getByRole("button", { name: "Send withdrawal" }).click();
  await expect(page.getByText("Withdrawal received")).toBeVisible();
});

test("newsletter confirm: success and expired states", async ({ page }) => {
  await page.goto("/en/newsletter/confirm?token=abc");
  await expect(page.getByRole("heading", { level: 1, name: "Subscription confirmed" })).toBeVisible();
  await page.goto("/en/newsletter/confirm");
  await expect(page.getByRole("heading", { level: 1, name: "This link has expired" })).toBeVisible();
  await page.goto("/de/newsletter/unsubscribe?token=abc");
  await expect(page.getByRole("heading", { level: 1, name: "Sie sind abgemeldet" })).toBeVisible();
});

test("404 offers popular pages", async ({ page }) => {
  await page.goto("/en/nothing-here");
  const nav = page.getByRole("navigation", { name: "Popular pages" });
  await expect(nav.getByRole("link", { name: "Tracking" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Get a price" })).toBeVisible();
});
