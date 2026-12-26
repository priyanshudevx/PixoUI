import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end, visual and accessibility tests for the docs app.
 *
 * The web server is the production build of apps/docs on a fixed port,
 * started through the docs app's own `next` binary so the suite does not
 * depend on pnpm/corepack being on PATH. Locally an already-running
 * server on the port is reused; in CI a fresh build always runs.
 *
 * Run:  pnpm test:e2e   (interactions + visual baselines)
 *       pnpm test:a11y  (axe scans)
 * First time on a machine:  pnpm exec playwright install chromium
 * (add --with-deps on Linux CI images without browser libraries).
 */
const PORT = 3100;
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  snapshotPathTemplate:
    "{testDir}/__screenshots__/{testFileName}/{arg}{-projectName}{-snapshotSuffix}{ext}",
  timeout: 60_000,
  expect: {
    timeout: 10_000,
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      scale: "css",
      // Small tolerance for font rasterisation differences; anything
      // structural still fails.
      maxDiffPixelRatio: 0.001,
    },
  },
  fullyParallel: true,
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI
    ? [["list"], ["html", { open: "never" }]]
    : [["list"]],
  outputDir: "test-results",
  use: {
    baseURL: BASE_URL,
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    locale: "en-US",
    timezoneId: "UTC",
    colorScheme: "light",
    reducedMotion: "reduce",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
      },
    },
  ],
  webServer: {
    command:
      "cd apps/docs && ./node_modules/.bin/next build && ./node_modules/.bin/next start -p 3100 -H 127.0.0.1",
    url: BASE_URL,
    timeout: 240_000,
    reuseExistingServer: !process.env.CI,
    stdout: "pipe",
    stderr: "pipe",
  },
});
