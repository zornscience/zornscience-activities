// Browser tests. Run with `npm run test:browser` (or `npx playwright test tests/e2e/keyboard.spec.js` for one file).
"use strict";
var {defineConfig} = require("@playwright/test");
var PORT = Number(process.env.ZSA_PORT || 4173);
var BROWSER = process.env.ZSA_BROWSER || "chromium";
if (["chromium", "webkit"].indexOf(BROWSER) < 0) throw new Error("ZSA_BROWSER must be chromium or webkit, not " + BROWSER);

module.exports = defineConfig({
  testDir: "tests/e2e",
  timeout: 120000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  // ZSA_BROWSER picks the engine: chromium (the default, and the one pull requests are tested on) or webkit (Safari's
  // engine, run weekly by .github/workflows/webkit.yml). ZSA_CHROMIUM_PATH runs the suite on an installed Chromium or
  // Chrome when Playwright's own download is unavailable.
  use: {baseURL: "http://127.0.0.1:" + PORT, browserName: BROWSER, viewport: {width: 1366, height: 657},
    launchOptions: BROWSER === "chromium" && process.env.ZSA_CHROMIUM_PATH ? {executablePath: process.env.ZSA_CHROMIUM_PATH, args: ["--no-sandbox"]} : {}},
  webServer: {command: "node tests/support/server.js " + PORT, url: "http://127.0.0.1:" + PORT + "/", reuseExistingServer: !process.env.CI}
});
