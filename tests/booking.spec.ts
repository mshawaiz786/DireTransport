import { expect, test, type Page } from "@playwright/test";

/** Booking flow (Phase 3): quote → details → payment → confirmation. */

async function hydrated(page: Page, selector: string) {
  await page.waitForFunction((sel) => {
    const el = document.querySelector(sel);
    return !!el && Object.keys(el).some((k) => k.startsWith("__reactProps"));
  }, selector);
}

async function completeQuote(page: Page) {
  await page.goto("/en/book?from=DE&fromPostcode=10115&to=FR&toPostcode=75001&weight=w5&service=standard");
  await hydrated(page, "#booking-quote");
  await expect(page.getByRole("heading", { level: 1, name: "Where is it going?" })).toBeVisible();
  await expect(page.getByLabel("Postcode").first()).toHaveValue("10115");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/en\/book\/details$/);
}

async function fillDetails(page: Page, email = "anna@example.com") {
  await hydrated(page, "#booking-details");
  const sender = page.getByRole("group", { name: "Sender" });
  await sender.getByLabel("Full name").fill("Anna Example");
  await sender.getByLabel("Street and house number").fill("Musterstraße 1");
  await sender.getByLabel("City").fill("Berlin");
  const recipient = page.getByRole("group", { name: "Recipient" });
  await recipient.getByLabel("Full name").fill("Jean Exemple");
  await recipient.getByLabel("Street and house number").fill("1 Rue de Rivoli");
  await recipient.getByLabel("City").fill("Paris");
  await page.getByText("08:00–12:00").click();
  await page.getByLabel("What are you sending?").fill("Books");
  await page.getByLabel("Value of the contents (€)").fill("50");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Phone", { exact: true }).fill("+49 30 123456");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/en\/book\/payment$/);
}

test("happy path: guest books a shipment end to end", async ({ page }) => {
  await completeQuote(page);
  await fillDetails(page);
  await hydrated(page, "#booking-payment");
  await expect(page.getByText("We'll create an account for anna@example.com")).toBeVisible();
  await page.getByText("Credit or debit card").click();
  await page.getByLabel(/expressly request that you start the service/).check();
  await expect(page.getByLabel(/news and offers/)).not.toBeChecked(); // never pre-ticked
  await page.getByRole("button", { name: "Order and pay" }).click();
  await expect(page).toHaveURL(/\/en\/book\/confirmation$/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1, name: "Booking confirmed" })).toBeFocused();
  await expect(page.getByText(/^DT[A-Z0-9]+$/)).toBeVisible();
});

test("details step shows an error summary and inline errors", async ({ page }) => {
  await completeQuote(page);
  await hydrated(page, "#booking-details");
  await page.getByRole("button", { name: "Continue" }).click();
  const summary = page.getByRole("alert").filter({ hasText: "Please correct the following" });
  await expect(summary).toBeFocused();
  await expect(summary.getByRole("link", { name: "Sender: Enter the full name." })).toBeVisible();
  await summary.getByRole("link", { name: "Enter a valid email address, for example name@example.com." }).click();
  await expect(page.getByLabel("Email")).toBeFocused();
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
});

test("payment failure is shown and the user can retry", async ({ page }) => {
  await completeQuote(page);
  await fillDetails(page, "anna+fail@example.com");
  await hydrated(page, "#booking-payment");
  await page.getByText("PayPal", { exact: true }).click();
  await page.getByLabel(/expressly request that you start the service/).check();
  await page.getByRole("button", { name: "Order and pay" }).click();
  await expect(page.getByText("Payment failed")).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL(/\/en\/book\/payment$/);
  await expect(page.getByRole("button", { name: "Order and pay" })).toBeEnabled();
});

test("opening a later step directly shows the session-expired state", async ({ page }) => {
  await page.goto("/en/book/payment");
  await expect(page.getByText("Your booking session has expired")).toBeVisible();
  await page.getByRole("link", { name: "Start again" }).click();
  await expect(page).toHaveURL(/\/en\/book$/);
});

test("quote step validates postcodes per country", async ({ page }) => {
  await page.goto("/en/book?from=DE&to=PL&weight=w2");
  await hydrated(page, "#booking-quote");
  await page.getByRole("group", { name: "From" }).getByLabel("Postcode").fill("123");
  await page.getByRole("group", { name: "To" }).getByLabel("Postcode").fill("00001");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter a valid postcode, for example 10115.").first()).toBeVisible();
  await expect(page.getByText("Enter a valid postcode, for example 00-001.").first()).toBeVisible();
});

test("signed-in customer: default saved method is preselected; new methods can be saved", async ({ page, context }) => {
  // Demo session cookie, as set by the mock sign-in (src/lib/api/session.ts).
  await context.addCookies([{ name: "dt-demo-session", value: "customer", domain: "localhost", path: "/" }]);
  await completeQuote(page);
  await fillDetails(page);
  await hydrated(page, "#booking-payment");
  await expect(page.getByText("You're signed in as demo@example.com")).toBeVisible();
  const saved = page.getByRole("group", { name: "Your saved payment methods" });
  await expect(saved.getByRole("radio", { name: /Visa\s+ending in\s+4242/ })).toBeChecked();
  await expect(saved.getByRole("radio", { name: /American Express/ })).toHaveCount(0); // expired
  await expect(page.getByText("1 expired card is hidden.")).toBeVisible();
  await expect(page.getByLabel("Save this payment method for future bookings")).toHaveCount(0);
  await page.getByText("Credit or debit card").click();
  await expect(page.getByLabel("Save this payment method for future bookings")).not.toBeChecked();
  await saved.getByText("Mastercard").click();
  await page.getByLabel(/expressly request that you start the service/).check();
  await page.getByRole("button", { name: "Order and pay" }).click();
  await expect(page).toHaveURL(/\/en\/book\/confirmation$/, { timeout: 15_000 });
});
