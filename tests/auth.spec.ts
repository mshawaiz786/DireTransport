import { expect, test, type Page } from "@playwright/test";

/** Authentication screens (Phase 5). Mock rules: password "wrong-password" fails, "+2fa" emails need a code. */

async function hydrated(page: Page, selector: string) {
  await page.waitForFunction((sel) => {
    const el = document.querySelector(sel);
    return !!el && Object.keys(el).some((k) => k.startsWith("__reactProps"));
  }, selector);
}

test("wrong password shows a focused form error and keeps the email", async ({ page }) => {
  await page.goto("/en/login");
  await hydrated(page, "#login-email");
  await page.locator("#login-email").fill("anna@example.com");
  await page.locator("#login-password").fill("wrong-password");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page.getByText("Email or password is incorrect.", { exact: false })).toBeVisible();
  await expect(page.locator("#login-email")).toHaveValue("anna@example.com");
});

test("show/hide password toggles the input type", async ({ page }) => {
  await page.goto("/en/login");
  await hydrated(page, "#login-password");
  const input = page.locator("#login-password");
  await expect(input).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Show password" }).click();
  await expect(input).toHaveAttribute("type", "text");
});

test("two-factor accounts are sent to the code screen, which validates codes", async ({ page }) => {
  await page.goto("/en/login");
  await hydrated(page, "#login-email");
  await page.locator("#login-email").fill("anna+2fa@example.com");
  await page.locator("#login-password").fill("correct horse battery");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/login\/verify$/);
  await hydrated(page, "#verify-code");
  await page.locator("#verify-code").fill("000000");
  await page.getByRole("button", { name: "Verify" }).click();
  await expect(page.getByText("That code isn't right.", { exact: false })).toBeVisible();
});

test("magic link leads to check-email with a resend cooldown", async ({ page }) => {
  await page.goto("/en/login");
  await hydrated(page, "#magic-email");
  await page.locator("#magic-email").fill("anna@example.com");
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(page).toHaveURL(/\/en\/login\/check-email\?email=anna%40example\.com/);
  await expect(page.getByText("We've sent a sign-in link to anna@example.com.", { exact: false })).toBeVisible();
  await expect(page.getByRole("button", { name: /Send again in/ })).toBeDisabled();
});

test("register validates, then asks to confirm the email", async ({ page }) => {
  await page.goto("/en/register");
  await hydrated(page, "#register-email");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByText("Use at least 12 characters.")).toBeVisible();
  await expect(page.locator("#register-newsletter")).not.toBeChecked();
  await page.locator("#register-name").fill("Anna Example");
  await page.locator("#register-email").fill("anna@example.com");
  await page.locator("#register-password").fill("a long enough password");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/check-email.*reason=verify/);
  await expect(page.getByText("Open it to confirm your email address.", { exact: false })).toBeVisible();
});

test("password reset never reveals whether an account exists", async ({ page }) => {
  await page.goto("/en/reset-password");
  await hydrated(page, "#reset-email");
  await page.locator("#reset-email").fill("nobody@example.com");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText("If an account exists for nobody@example.com", { exact: false })).toBeVisible();
});

test("set password: mismatch error, expired link, success", async ({ page }) => {
  await page.goto("/en/set-password?token=abc");
  await hydrated(page, "#new-password");
  await page.locator("#new-password").fill("a long enough password");
  await page.locator("#confirm-password").fill("something else entirely");
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(page.getByText("The passwords don't match.")).toBeVisible();
  // Password fields are cleared after a failed submit (React 19 form reset; standard for passwords).
  await page.locator("#new-password").fill("a long enough password");
  await page.locator("#confirm-password").fill("a long enough password");
  await page.getByRole("button", { name: "Save password" }).click();
  await expect(page.getByText("Password saved")).toBeVisible();

  await page.goto("/en/set-password");
  await expect(page.getByText("This link is invalid or has expired.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Request a new link" })).toBeVisible();
});

test("logging in starts a session; logging out ends it", async ({ page, context }) => {
  await page.goto("/en/login");
  await hydrated(page, "#login-email");
  await page.locator("#login-email").fill("anna@example.com");
  await page.locator("#login-password").fill("a-long-password");
  await page.getByRole("button", { name: "Log in", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/account$/);
  const session = async () => (await context.cookies()).find((c) => c.name === "dt-demo-session");
  expect(await session()).toMatchObject({ httpOnly: true, sameSite: "Lax" });

  await page.setViewportSize({ width: 1280, height: 900 });
  await page.locator("aside").getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/en\/login$/);
  expect(await session()).toBeUndefined();
});
