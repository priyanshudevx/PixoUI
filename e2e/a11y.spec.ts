import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { disableMotion, gotoStable, setTheme } from "./helpers";

/**
 * Axe accessibility scans (WCAG 2.0/2.1 A + AA).
 *
 * Serious and critical violations fail the test so regressions are
 * caught. Moderate/minor findings are reported in the test output and
 * attached as JSON, but do not fail the run.
 *
 * Run:  pnpm test:a11y
 */

type Impact = "critical" | "serious" | "moderate" | "minor";

const PAGES = [
  { name: "home", path: "/" },
  { name: "docs overview", path: "/docs" },
  { name: "button", path: "/docs/components/button" },
  { name: "input", path: "/docs/components/input" },
  { name: "chat-composer", path: "/docs/components/chat-composer" },
  { name: "approval-card", path: "/docs/components/approval-card" },
  { name: "data-table", path: "/docs/components/data-table" },
  { name: "dialog (closed)", path: "/docs/components/dialog" },
  { name: "icons", path: "/docs/icons" },
] as const;

async function scan(
  page: import("@playwright/test").Page,
  testInfo: import("@playwright/test").TestInfo,
  label: string,
) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  const counts: Record<Impact, number> = {
    critical: 0,
    serious: 0,
    moderate: 0,
    minor: 0,
  };
  const blocking: string[] = [];
  const advisory: string[] = [];

  for (const violation of results.violations) {
    const impact = (violation.impact ?? "minor") as Impact;
    // Count affected elements, not just rules, so numbers are comparable.
    counts[impact] += violation.nodes.length;
    const line = `${violation.id} (${impact}, ${violation.nodes.length} node(s)): ${violation.help} — ${violation.nodes
      .slice(0, 5)
      .map((node) => node.target.join(" "))
      .join(" | ")}`;
    if (impact === "critical" || impact === "serious") {
      blocking.push(line);
    } else {
      advisory.push(line);
    }
  }

  const summary =
    `[axe] ${label}: critical=${counts.critical} serious=${counts.serious} ` +
    `moderate=${counts.moderate} minor=${counts.minor}` +
    (advisory.length ? `\n  advisory: ${advisory.join("\n  advisory: ")}` : "");
  console.log(summary);
  testInfo.annotations.push({ type: "axe", description: summary });
  await testInfo.attach(`axe-${label.replace(/[^a-z0-9]+/gi, "-")}.json`, {
    body: JSON.stringify(results.violations, null, 2),
    contentType: "application/json",
  });

  expect(
    blocking,
    `serious/critical axe violations on ${label}:\n${blocking.join("\n")}`,
  ).toEqual([]);
}

for (const { name, path } of PAGES) {
  for (const theme of ["light", "dark"] as const) {
    test(`axe: ${name} (${theme}) has no serious/critical violations`, async ({
      page,
    }, testInfo) => {
      await gotoStable(page, path);
      if (theme === "dark") {
        await setTheme(page, "dark");
      }
      await disableMotion(page);
      await scan(page, testInfo, `${name} ${theme} (${path})`);
    });
  }
}

test("axe: dialog open state has no serious/critical violations", async ({
  page,
}, testInfo) => {
  await gotoStable(page, "/docs/components/dialog");
  await disableMotion(page);
  await page.getByRole("button", { name: "Open dialog" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await scan(page, testInfo, "dialog open (/docs/components/dialog)");
});
