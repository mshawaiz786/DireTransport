import { expect, test } from "@playwright/test";

/** SEO pages and blog (Phase 9). */

test("country page: localized title, prices, breadcrumb JSON-LD, preset destination", async ({ page }) => {
  await page.goto("/de/destinations/pl");
  await expect(page.getByRole("heading", { level: 1, name: "Paket nach Polen versenden" })).toBeVisible();
  await expect(page.getByRole("table", { name: "Preise Deutschland → Polen" })).toBeVisible();
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.some((j) => j.includes('"BreadcrumbList"'))).toBe(true);
  await expect(page.getByRole("group", { name: "Nach" }).getByRole("combobox")).toHaveValue("PL");
  await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", /\/de\/destinations\/pl$/);
});

test("route page and its booking link", async ({ page }) => {
  await page.goto("/en/routes/de-fr");
  await expect(page.getByRole("heading", { level: 1, name: "Courier Germany → France" })).toBeVisible();
  await expect(page.getByText("No customs declaration is needed", { exact: false })).toBeVisible();
  await page.getByRole("link", { name: "Book this route" }).click();
  await expect(page).toHaveURL(/\/en\/book\?from=DE&to=FR/);
});

test("unknown country shows not-found", async ({ page }) => {
  await page.goto("/en/destinations/xx");
  await expect(page.getByRole("heading", { level: 1, name: "Page not found" })).toBeVisible();
});

test("destinations index lists every enabled country", async ({ page }) => {
  await page.goto("/en/destinations");
  await expect(page.getByRole("navigation", { name: "Countries" }).getByRole("link")).toHaveCount(27);
});

test("blog list and article template", async ({ page }) => {
  await page.goto("/en/blog");
  await page.getByRole("link", { name: /How to Pack a Parcel/ }).click();
  await expect(page).toHaveURL(/\/en\/blog\/how-to-pack-a-parcel$/);
  // Next keeps the previous route mounted but hidden (<Activity>), so count accessible headings only.
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
});

test("sitemap includes country and route pages with hreflang; home has Organization data", async ({
  page,
  request,
}) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain("/de/routes/de-fr");
  expect(xml).toContain("/pl/destinations/pl");
  expect(xml).toContain('hreflang="x-default"');
  await page.goto("/en");
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(ld.some((j) => j.includes('"Organization"'))).toBe(true);
});
