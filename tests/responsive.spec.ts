import { expect, test, type Page } from "@playwright/test";

/**
 * Responsive check (PROJECT_BRIEF §14.7, DESIGN_GUIDELINES §5.5).
 * Every page at every width: no horizontal scrolling. Screenshots are saved to
 * screenshots/ for visual review. Add each new page to PAGES.
 */
const WIDTHS = [320, 360, 375, 390, 414, 768, 834, 1024, 1280, 1440, 1920, 2560];
const PAGES = [
  "/en",
  "/de",
  "/fr",
  "/it",
  "/es",
  "/nl",
  "/pl",
  "/en/this-page-does-not-exist",
  "/en/book",
  "/de/book?to=FR&weight=w5",
  "/en/tracking",
  "/en/login",
  "/en/account",
  "/de/account/shipments",
  "/en/account/shipments/S1005",
  "/pl/account/addresses",
  "/de/account/payment-methods",
  "/fr/account/profile",
  "/en/services",
  "/de/services/business-shipping",
  "/fr/pricing",
  "/en/business",
  "/nl/about",
  "/pl/contact",
  "/de/faq",
  "/it/packing-guide",
  "/es/prohibited-items",
  "/en/insurance",
  "/en/destinations",
  "/pl/destinations/pl",
  "/de/routes/de-fr",
  "/en/blog",
  "/fr/blog/how-to-pack-a-parcel",
  "/de/legal-notice",
  "/pl/privacy",
  "/en/cancellation-policy",
  "/nl/cookie-settings",
  "/en/newsletter/confirm?token=abc",
  "/en/admin",
  "/de/admin/orders",
  "/en/admin/orders/S1003",
  "/de/admin/pricing",
  "/en/admin/settings",
  "/pl/admin/reports",
  "/de/register",
  "/pl/set-password?token=abc",
  "/pl/tracking?numbers=DT1A2B3C4D,DT77777777,DT404AAAAA",
];
const SCREENSHOTS = !!process.env.SCREENSHOTS;

async function horizontalOverflow(page: Page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const overflow = doc.scrollWidth - doc.clientWidth;
    if (overflow <= 0) return null;
    // Report the elements that stick out, to make fixing easy.
    // Ignore content inside horizontal scroll containers (carousels): that's intended.
    const insideScroller = (el: Element) => {
      for (let p = el.parentElement; p; p = p.parentElement) {
        const ox = getComputedStyle(p).overflowX;
        if (ox === "auto" || ox === "scroll" || ox === "hidden" || ox === "clip") return true;
      }
      return false;
    };
    const offenders = [...document.querySelectorAll("body *")]
      .filter((el) => el.getBoundingClientRect().right > doc.clientWidth + 1 && !insideScroller(el))
      .slice(0, 5)
      .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ").slice(0, 3).join(".")}`);
    return { overflow, offenders };
  });
}

/** Waits until React has hydrated the element (its event handlers are attached). */
async function waitForHydration(page: Page, selector: string) {
  await page.waitForFunction((sel) => {
    const el = document.querySelector(sel);
    return !!el && Object.keys(el).some((key) => key.startsWith("__reactProps"));
  }, selector);
}

for (const path of PAGES) {
  for (const width of WIDTHS) {
    test(`no horizontal overflow (dark): ${path} @ ${width}px`, async ({ page }) => {
      test.skip(![320, 768, 1440].includes(width), "dark mode checked at key widths");
      await page.emulateMedia({ colorScheme: "dark" });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      expect(await horizontalOverflow(page)).toBeNull();
      if (SCREENSHOTS) {
        await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
        const name = `dark${path.replaceAll("/", "_").replace(/[?&=]/g, "-")}-${width}.png`;
        await page.screenshot({ path: `screenshots/${name}`, fullPage: true });
      }
    });
    test(`no horizontal overflow: ${path} @ ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 768 ? 800 : 900 });
      await page.goto(path);
      expect(await horizontalOverflow(page)).toBeNull();
      if (SCREENSHOTS) {
        // Reduced motion shows all scroll-revealed content in a full-page capture.
        await page.emulateMedia({ reducedMotion: "reduce" });
        const name = `${path.replaceAll("/", "_").replace(/[?&=]/g, "-") || "root"}-${width}.png`;
        await page.screenshot({ path: `screenshots/${name}`, fullPage: true });
      }
    });
  }
}

test("mobile menu opens, traps focus, closes with Escape", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/en");
  await waitForHydration(page, "button[aria-haspopup=dialog]");
  const openButton = page.getByRole("button", { name: "Open menu" });
  await openButton.click();
  const dialog = page.getByRole("dialog", { name: "Mobile navigation" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: "Tracking" })).toBeVisible();
  expect(await horizontalOverflow(page)).toBeNull();
  if (SCREENSHOTS) {
    await page.waitForTimeout(400); // let the open animation finish
    await page.screenshot({ path: "screenshots/mobile-menu-375.png" });
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("services dropdown and language switcher work by keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en");
  await waitForHydration(page, "header button[aria-controls]");
  const services = page.getByRole("button", { name: "Services", exact: true });
  await services.focus();
  await page.keyboard.press("Enter");
  await expect(services).toHaveAttribute("aria-expanded", "true");
  const mainNav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(mainNav.getByRole("link", { name: "All services" })).toBeVisible();
  if (SCREENSHOTS) await page.screenshot({ path: "screenshots/services-menu-1440.png" });
  await page.keyboard.press("Escape");
  await expect(services).toHaveAttribute("aria-expanded", "false");
  await expect(services).toBeFocused();

  await page
    .getByRole("button", { name: /Change language/ })
    .first()
    .click();
  await page.getByRole("link", { name: "Deutsch" }).first().click();
  await expect(page).toHaveURL(/\/de$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
});

test("skip link is the first tab stop and moves focus to main", async ({ page }) => {
  await page.goto("/en");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});
