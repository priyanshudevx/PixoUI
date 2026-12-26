import { expect, test } from "@playwright/test";
import { gotoStable, prepareScreenshot, setTheme } from "./helpers";

/**
 * Visual baselines: viewport-sized (1280x800) shots, light + dark, for
 * the home page, the docs overview and two representative component
 * pages. Full-page shots are avoided on purpose — the home showcase and
 * the docs sidebar are long and contain timers/streaming demos lower
 * down, which would make baselines flaky. The top viewport of each page
 * is static once fonts load and motion is disabled.
 *
 * Regenerate after an intentional visual change:
 *   pnpm exec playwright test e2e/visual.spec.ts --update-snapshots
 * then re-run without the flag and confirm the baselines pass as-is.
 */
const PAGES = [
  { name: "home", path: "/" },
  { name: "docs", path: "/docs" },
  { name: "button", path: "/docs/components/button" },
  { name: "chat-composer", path: "/docs/components/chat-composer" },
] as const;

for (const { name, path } of PAGES) {
  for (const theme of ["light", "dark"] as const) {
    test(`${name} page looks right in ${theme}`, async ({ page }) => {
      await gotoStable(page, path);
      if (theme === "dark") {
        await setTheme(page, "dark");
      }
      await prepareScreenshot(page);
      await expect(page).toHaveScreenshot(`${name}-${theme}.png`);
    });
  }
}
