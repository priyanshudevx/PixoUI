import { expect, type Page } from "@playwright/test";

/**
 * Shared helpers for the docs e2e / visual / a11y suites.
 *
 * Stability rules: wait for fonts before screenshots, kill animations
 * and transitions with injected CSS (on top of reducedMotion: "reduce"
 * and Playwright's animations: "disabled"), and drive the theme/style
 * switch through its real buttons, retrying until hydration has wired
 * the click handler and the root attribute actually changes.
 */

export async function gotoStable(page: Page, path: string) {
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await expect(page.locator("h1").first()).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

export async function disableMotion(page: Page) {
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation: none !important;
        transition: none !important;
        caret-color: transparent !important;
        scroll-behavior: auto !important;
      }
    `,
  });
}

async function setRootAttribute(
  page: Page,
  attribute: "data-theme" | "data-style",
  value: string,
  buttonName: string,
) {
  const root = page.locator("html");
  await expect(async () => {
    if ((await root.getAttribute(attribute)) !== value) {
      await page
        .getByRole("button", { name: buttonName, exact: true })
        .first()
        .click();
    }
    await expect(root).toHaveAttribute(attribute, value);
  }).toPass({ timeout: 10_000 });
}

export async function setTheme(page: Page, theme: "light" | "dark") {
  await setRootAttribute(
    page,
    "data-theme",
    theme,
    theme === "dark" ? "Dark" : "Light",
  );
}

export async function setStyle(page: Page, style: "lively" | "quiet") {
  await setRootAttribute(
    page,
    "data-style",
    style,
    style === "quiet" ? "Quiet" : "Lively",
  );
}

/** Prepare a page for a deterministic viewport screenshot. */
export async function prepareScreenshot(page: Page) {
  await disableMotion(page);
  await page.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo(0, 0);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  });
  await page.mouse.move(0, 0);
}
