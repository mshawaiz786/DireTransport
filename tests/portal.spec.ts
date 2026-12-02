import { expect, test, type Page } from "@playwright/test";

/** Customer portal (Phase 6), against mock data. */

async function hydrated(page: Page, selector: string) {
  await page.waitForFunction((sel) => {
    const el = document.querySelector(sel);
    return !!el && Object.keys(el).some((k) => k.startsWith("__reactProps"));
  }, selector);
}

test("dashboard shows active shipments and the demo banner", async ({ page }) => {
  await page.goto("/en/account");
  await expect(page.getByRole("heading", { level: 1, name: "Hello, Demo" })).toBeVisible();
  await expect(page.getByText("Demo account:", { exact: false })).toBeVisible();
  await expect(page.getByRole("heading", { name: /active shipments?/ })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Account navigation" }).first()).toBeVisible();
});

test("shipments: search, status filter, empty state and pagination", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/en/account/shipments");
  await expect(page.getByRole("status").filter({ hasText: "23 shipments" })).toBeVisible();
  await expect(page.getByText("Page 1 of 3")).toBeVisible();
  await page.getByRole("link", { name: "Next" }).click();
  await expect(page.getByText("Page 2 of 3")).toBeVisible();

  await page.getByLabel("Search", { exact: true }).fill("Paris");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL(/q=Paris/);
  await expect(page.getByRole("status").filter({ hasText: "4 shipments" })).toBeVisible();

  await page.goto("/en/account/shipments?q=nothing-matches");
  await expect(page.getByRole("heading", { name: "No shipments found" })).toBeVisible();
  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/en\/account\/shipments$/);
});

test("shipment detail and Book again pre-fill the booking flow", async ({ page }) => {
  await page.goto("/en/account/shipments/S1000");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("DT");
  await page.getByRole("link", { name: "Book again" }).first().click();
  await expect(page).toHaveURL(/\/en\/book\?from=DE&to=FR&weight=w2&service=express/);
});

test("unknown shipment shows the not-found page", async ({ page }) => {
  // Streams inside the portal's Suspense boundary, so the HTTP status is already 200;
  // the not-found UI (and noindex) is what matters for this private page.
  await page.goto("/en/account/shipments/DOES-NOT-EXIST");
  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
});

test("address book: validation, save with toast, delete with confirmation", async ({ page }) => {
  await page.goto("/en/account/addresses");
  await hydrated(page, "main button");
  await page.getByRole("button", { name: "Add address" }).click();
  await page.getByRole("button", { name: "Save address" }).click();
  await expect(page.getByText("Enter the full name.")).toBeVisible();
  await page.getByLabel("Full name").fill("Max Muster");
  await page.getByLabel("Street and house number").fill("Hauptstraße 5");
  await page.getByLabel("Postcode").fill("10117");
  await page.getByLabel("City").fill("Berlin");
  await page.getByRole("button", { name: "Save address" }).click();
  await expect(page.getByRole("region", { name: "Notifications" }).getByText("Address saved")).toBeVisible();
  await expect(page.getByText("Hauptstraße 5")).toBeVisible();

  await page.getByRole("button", { name: /Delete\s*:\s*Max Muster/ }).click();
  const dialog = page.getByRole("dialog", { name: "Delete this address?" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("Hauptstraße 5")).toBeHidden();
});

test("profile save shows a success toast; account deletion needs confirmation", async ({ page }) => {
  await page.goto("/en/account/profile");
  await hydrated(page, "#profile-name");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("region", { name: "Notifications" }).getByText("Profile saved")).toBeVisible();

  await page.goto("/en/account/privacy");
  await hydrated(page, "main button");
  await page.getByRole("button", { name: "Delete account" }).click();
  await expect(page.getByRole("dialog", { name: "Delete your account?" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Delete your account?" })).toBeHidden();
});

test("payment methods: states, set default, add, remove with confirmation", async ({ page }) => {
  await page.goto("/en/account/payment-methods");
  await hydrated(page, "main button");
  await expect(page.getByRole("heading", { level: 1, name: "Payment Methods" })).toBeVisible();
  await expect(page.getByText("Expires soon").first()).toBeVisible();
  await expect(page.getByText("This card has expired")).toBeVisible();
  // Expired cards can't become the default.
  await expect(page.getByRole("button", { name: /Set as default\s*:\s*American Express/ })).toHaveCount(0);

  await page.getByRole("button", { name: /Set as default\s*:\s*Mastercard/ }).click();
  await expect(
    page.getByRole("region", { name: "Notifications" }).getByText("Mastercard ending in 4444 is now your default"),
  ).toBeVisible();

  await page.getByRole("button", { name: "Add payment method" }).first().click();
  await page.getByText("SEPA Direct Debit", { exact: true }).first().click();
  await expect(page.getByLabel("Use as my default payment method")).not.toBeChecked();
  await page.getByRole("button", { name: "Save payment method" }).click();
  await expect(
    page.getByRole("region", { name: "Notifications" }).getByText("Bank account ending in 0130 saved"),
  ).toBeVisible();

  await page.getByRole("button", { name: /Remove\s*:\s*Mastercard/ }).click();
  const dialog = page.getByRole("dialog", { name: "Remove this payment method?" });
  await expect(dialog).toContainText("is your default payment method");
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
  await dialog.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("region", { name: "Notifications" }).getByText("Payment method removed")).toBeVisible();
  await expect(page.getByText("Visa ending in 4242 is now your default.")).toBeVisible();
});
