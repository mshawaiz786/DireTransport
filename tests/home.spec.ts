import { expect, test, type Page } from "@playwright/test";

/** Booking widget on the home page (Phase 2). */

async function ready(page: Page) {
  await page.goto("/en");
  // Wait for hydration of the widget (tabs get React handlers).
  await page.waitForFunction(() => {
    const tab = document.querySelector('[role="tab"]');
    return !!tab && Object.keys(tab).some((k) => k.startsWith("__reactProps"));
  });
  return page.getByRole("tabpanel", { name: "Send a parcel" });
}

/** The widget opens on "Within a country"; the From/To country fields appear for cross-border sends. */
async function crossBorder(panel: ReturnType<Page["getByRole"]>) {
  await panel.getByText("To another country").click();
  await expect(panel.getByRole("radio", { name: "To another country" })).toBeChecked();
}

test("shows a live price once route and weight are chosen", async ({ page }) => {
  const panel = await ready(page);
  await expect(panel.getByText("Choose the route and the weight to see your price.")).toBeVisible();

  await crossBorder(panel);
  await panel.getByRole("group", { name: "To" }).getByRole("combobox").selectOption("FR");
  await panel.getByText("up to 5 kg").click();

  // Loading state, then the price with VAT note and demo notice.
  await expect(panel.getByText(/€/)).toBeVisible();
  await expect(panel.getByText("incl. VAT")).toBeVisible();
  await expect(panel.getByText(/Example price/)).toBeVisible();
});

test("Continue validates required fields and focuses the first error", async ({ page }) => {
  const panel = await ready(page);
  await crossBorder(panel);
  await panel.getByRole("button", { name: "Continue" }).click();

  await expect(panel.getByText("Enter a postcode.").first()).toBeVisible();
  await expect(panel.getByText("Choose a country.")).toBeVisible();
  await expect(panel.getByText("Choose a weight.")).toBeVisible();
  // Germany is preselected, so the first invalid field is the origin postcode.
  await expect(panel.getByRole("group", { name: "From" }).getByPlaceholder("Postcode")).toBeFocused();
  await expect(page).toHaveURL(/\/en$/);
});

test("valid form submits to the booking page with the entered data", async ({ page }) => {
  const panel = await ready(page);
  await crossBorder(panel);
  await panel.getByRole("group", { name: "From" }).getByPlaceholder("Postcode").fill("10115");
  await panel.getByRole("group", { name: "To" }).getByRole("combobox").selectOption("PL");
  await panel.getByRole("group", { name: "To" }).getByPlaceholder("Postcode").fill("00-001");
  await panel.getByText("up to 2 kg").click();
  await panel.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(
    /\/en\/book\?scope=international&from=DE&fromPostcode=10115&to=PL&toPostcode=00-001&weight=w2&service=standard/,
  );
});

test("tabs work with the keyboard and Track validates input", async ({ page }) => {
  await ready(page);
  const sendTab = page.getByRole("tab", { name: "Send a parcel" });
  await sendTab.focus();
  await page.keyboard.press("ArrowRight");
  const trackTab = page.getByRole("tab", { name: "Track" });
  await expect(trackTab).toBeFocused();
  await expect(trackTab).toHaveAttribute("aria-selected", "true");

  const panel = page.getByRole("tabpanel", { name: "Track" });
  await panel.getByRole("button", { name: "Track" }).click();
  await expect(panel.getByText("Enter at least one tracking number.")).toBeVisible();
  await expect(panel.getByLabel("Tracking numbers")).toBeFocused();

  await panel.getByLabel("Tracking numbers").fill("DT123, DT456");
  await panel.getByRole("button", { name: "Track" }).click();
  await expect(page).toHaveURL(/\/en\/tracking\?numbers=DT123%2C\+DT456/);
});
