import { expect, test, type Page } from "@playwright/test";

/** Admin panel (Phase 7), against mock data. */

async function hydrated(page: Page, selector: string) {
  await page.waitForFunction((sel) => {
    const el = document.querySelector(sel);
    return !!el && Object.keys(el).some((k) => k.startsWith("__reactProps"));
  }, selector);
}
const toasts = (page: Page) => page.getByRole("region", { name: "Notifications" });

test("dashboard shows KPIs and latest orders; admin pages are noindex", async ({ page }) => {
  await page.goto("/en/admin");
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
  await expect(page.getByText("Delivery Problems", { exact: true }).first()).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("orders: filter by status and open an order", async ({ page }) => {
  await page.goto("/en/admin/orders?status=exception");
  await expect(page.getByRole("status").filter({ hasText: "1 shipment" })).toBeVisible();
  await page.getByRole("link", { name: /^DT/ }).first().click();
  await expect(page).toHaveURL(/\/en\/admin\/orders\/S\d+$/);
  await expect(page.getByRole("heading", { name: "Update status" })).toBeVisible();
});

test("order: status update toast and cancel confirmation", async ({ page }) => {
  await page.goto("/en/admin/orders/S1001");
  await hydrated(page, "#order-status");
  await page.locator("#order-status").selectOption("delivered");
  await page.getByRole("button", { name: "Save status" }).click();
  await expect(toasts(page).getByText("Status updated")).toBeVisible();
  await page.getByRole("button", { name: "Cancel order" }).click();
  const dialog = page.getByRole("dialog", { name: "Cancel this order?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel order" }).click();
  await expect(toasts(page).getByText("Order cancelled")).toBeVisible();
});

test("pricing: brackets must ascend; tabs work with arrow keys", async ({ page }) => {
  await page.goto("/en/admin/pricing");
  await hydrated(page, "#kg-1");
  await page.locator("#kg-1").fill("1");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Must be higher than the previous bracket.")).toBeVisible();
  await expect(page.locator("#kg-1")).toBeFocused();

  await page.getByRole("tab", { name: "Weight brackets" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Surcharges" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("switch", { name: "Express" })).toBeVisible();
});

test("settings: app promotion needs a store URL", async ({ page }) => {
  await page.goto("/en/admin/settings");
  await hydrated(page, "[role=switch]");
  const appSwitch = page.getByRole("switch", { name: "App promotion" });
  await expect(appSwitch).toHaveAttribute("aria-checked", "false");
  await appSwitch.click();
  await expect(appSwitch).toHaveAttribute("aria-checked", "true");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByText("Add at least one store URL", { exact: false })).toBeVisible();
  await page.getByLabel("App Store URL").fill("https://apps.apple.com/app/id000");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(toasts(page).getByText("Changes saved")).toBeVisible();
});

test("users: invite validates email; reports chart has a data table; audit log lists events", async ({ page }) => {
  await page.goto("/en/admin/users");
  await hydrated(page, "#invite-email");
  await page.getByRole("button", { name: "Send invitation" }).click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await page.getByLabel("Email").fill("new@example.com");
  await page.getByRole("button", { name: "Send invitation" }).click();
  await expect(toasts(page).getByText("Invitation sent to new@example.com")).toBeVisible();

  await page.goto("/en/admin/reports");
  await expect(page.getByRole("table", { name: "Bookings per week" })).toBeAttached();

  await page.goto("/en/admin/audit-log");
  await expect(page.locator("main ol > li")).toHaveCount(18);
});
