import { expect, test } from "@playwright/test";

/** Public tracking page (Phase 4). */

test("empty state when no number is given", async ({ page }) => {
  await page.goto("/en/tracking");
  await expect(page.getByRole("heading", { level: 1, name: "Track your shipment" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Find your shipment" })).toBeVisible();
});

test("several numbers: found, not found and invalid results", async ({ page }) => {
  await page.goto("/en/tracking?numbers=DT1A2B3C4D,+DT404XYZAB,+abc");
  await expect(page.getByRole("heading", { name: "3 shipments" })).toBeVisible();
  const found = page.getByRole("article", { name: "DT1A2B3C4D" });
  await expect(found.getByText("Shipment history")).toBeVisible();
  await expect(found.getByText(/Example tracking data/)).toBeVisible();
  await expect(page.getByText("We couldn't find DT404XYZAB")).toBeVisible();
  await expect(page.getByText("ABC isn't a valid tracking number")).toBeVisible();
  // The form keeps the numbers so they can be edited.
  await expect(page.getByLabel("Tracking numbers")).toHaveValue("DT1A2B3C4D, DT404XYZAB, ABC");
});

test("submitting empty shows an inline error; valid input updates the URL", async ({ page }) => {
  await page.goto("/en/tracking");
  await page.waitForFunction(() => {
    const el = document.querySelector("#tracking-numbers");
    return !!el && Object.keys(el).some((k) => k.startsWith("__reactProps"));
  });
  await page.getByRole("button", { name: "Track", exact: true }).click();
  await expect(page.getByText("Enter at least one tracking number.")).toBeVisible();
  await expect(page.getByLabel("Tracking numbers")).toBeFocused();
  await page.getByLabel("Tracking numbers").fill("DT9Z8Y7X6W");
  await page.getByRole("button", { name: "Track", exact: true }).click();
  await expect(page).toHaveURL(/numbers=DT9Z8Y7X6W/);
  await expect(page.getByRole("heading", { name: "1 shipment" })).toBeVisible();
});

test("more than 10 numbers shows a warning", async ({ page }) => {
  const many = Array.from({ length: 12 }, (_, i) => `DT0000000${String(i).padStart(2, "0")}`).join(",");
  await page.goto(`/en/tracking?numbers=${many}`);
  await expect(page.getByText("We show the first 10 numbers.", { exact: false })).toBeVisible();
  await expect(page.getByRole("heading", { name: "10 shipments" })).toBeVisible();
});
