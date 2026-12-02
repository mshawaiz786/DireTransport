#!/usr/bin/env node
/**
 * Lighthouse budget check (PROJECT_BRIEF §11.1, §17): mobile, every category ≥ 90.
 * Usage: npm run build && npm run lighthouse   (starts `next start` on port 3130)
 * Uses CHROME_PATH or the local Chrome / Playwright Chromium.
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";

const PORT = 3130;
const PAGES = ["/en", "/de/book?to=FR&weight=w5", "/en/tracking", "/en/pricing", "/de/destinations/pl", "/en/faq"];
const MIN = 90;
// Outside production, robots.txt blocks indexing and canonicals point to NEXT_PUBLIC_SITE_URL,
// so those two SEO audits are skipped (they're checked on the production build).
const production = process.env.APP_ENV === "production";
const skipAudits = production ? [] : ["is-crawlable", "canonical"];

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    join(homedir(), "Library/Caches/ms-playwright/chromium-1255/chrome-mac/Chromium.app/Contents/MacOS/Chromium"),
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ];
  return candidates.find((c) => c && existsSync(c));
}

const server = spawn("npx", ["next", "start", "-p", String(PORT)], { stdio: "ignore" });
await new Promise((resolve) => setTimeout(resolve, 3000));

const chrome = await chromeLauncher.launch({
  chromePath: findChrome(),
  chromeFlags: ["--headless=new", "--no-sandbox"],
});
let failed = false;
if (!production) console.log("(non-production build: skipping SEO audits is-crawlable, canonical)");
try {
  for (const path of PAGES) {
    const result = await lighthouse(`http://localhost:${PORT}${path}`, {
      port: chrome.port,
      output: "json",
      logLevel: "error",
      skipAudits,
      formFactor: "mobile",
      screenEmulation: { mobile: true, width: 412, height: 823, deviceScaleFactor: 1.75, disabled: false },
    });
    const scores = Object.fromEntries(
      Object.entries(result.lhr.categories).map(([key, c]) => [key, Math.round((c.score ?? 0) * 100)]),
    );
    const low = Object.entries(scores).filter(([, s]) => s < MIN);
    if (low.length) failed = true;
    const lcp = result.lhr.audits["largest-contentful-paint"]?.displayValue;
    const cls = result.lhr.audits["cumulative-layout-shift"]?.displayValue;
    console.log(`${low.length ? "✗" : "✓"} ${path}  ${JSON.stringify(scores)}  LCP ${lcp}  CLS ${cls}`);
  }
} finally {
  await chrome.kill();
  server.kill();
}
process.exit(failed ? 1 : 0);
