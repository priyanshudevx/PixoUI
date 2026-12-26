import { expect, test } from "@playwright/test";
import { gotoStable, setStyle, setTheme } from "./helpers";

test.describe("navigation", () => {
  test("home loads and the Docs link opens /docs", async ({ page }) => {
    await gotoStable(page, "/");
    await expect(page).toHaveTitle(/PixoUI/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Components for AI products",
    );

    await page
      .getByRole("navigation", { name: "Site" })
      .getByRole("link", { name: "Docs", exact: true })
      .click();

    await expect(page).toHaveURL(/\/docs$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "PixoUI documentation" }),
    ).toBeVisible();
  });

  test("sidebar search filters pages and opens a component page", async ({
    page,
  }) => {
    await gotoStable(page, "/docs");
    const nav = page.getByRole("navigation", { name: "Documentation" });
    await expect(
      nav.getByRole("link", { name: "Button", exact: true }),
    ).toBeVisible();

    await page.getByLabel("Filter documentation pages").fill("chat composer");

    await expect(
      nav.getByRole("link", { name: "Chat composer", exact: true }),
    ).toBeVisible();
    await expect(
      nav.getByRole("link", { name: "Button", exact: true }),
    ).toHaveCount(0);

    await nav.getByRole("link", { name: "Chat composer", exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/components\/chat-composer$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Chat composer" }),
    ).toBeVisible();
  });

  test("sidebar search shows an empty state for no matches", async ({
    page,
  }) => {
    await gotoStable(page, "/docs");
    await page
      .getByLabel("Filter documentation pages")
      .fill("zzzz-no-such-page");
    await expect(page.getByText(/No pages match/)).toBeVisible();
  });

  test("mobile drawer opens and its search filters", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await gotoStable(page, "/docs");

    const menu = page.getByRole("button", { name: "Open menu" });
    await expect(menu).toBeVisible();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await menu.click();
    await expect(
      page.getByRole("button", { name: "Close menu" }),
    ).toHaveAttribute("aria-expanded", "true");

    const search = page.locator(
      'input[aria-label="Filter documentation pages"]:visible',
    );
    await search.fill("approval");
    const link = page.locator(
      'nav[aria-label="Documentation"] a[href="/docs/components/approval-card"]:visible',
    );
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(/\/docs\/components\/approval-card$/);
  });
});

const REPRESENTATIVE_PAGES = [
  {
    slug: "button",
    heading: "Button",
    check: async (page: import("@playwright/test").Page) => {
      await expect(
        page.getByRole("button", { name: /Continue/ }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Disabled", exact: true }),
      ).toBeDisabled();
    },
  },
  {
    slug: "input",
    heading: "Input",
    check: async (page: import("@playwright/test").Page) => {
      await expect(page.getByLabel("Project name")).toBeVisible();
      await expect(page.getByLabel("Small input")).toBeVisible();
    },
  },
  {
    slug: "chat-composer",
    heading: "Chat composer",
    check: async (page: import("@playwright/test").Page) => {
      await expect(page.getByLabel("Message", { exact: true })).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Send message" }),
      ).toBeDisabled();
    },
  },
  {
    slug: "approval-card",
    heading: "Approval card",
    check: async (page: import("@playwright/test").Page) => {
      await expect(
        page.getByText("Apply these changes?", { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Approve", exact: true }),
      ).toBeEnabled();
      await expect(
        page.getByRole("button", { name: "Deny", exact: true }),
      ).toBeEnabled();
    },
  },
  {
    slug: "data-table",
    heading: "Data table",
    check: async (page: import("@playwright/test").Page) => {
      await expect(
        page.getByRole("columnheader", { name: /Name/ }),
      ).toBeVisible();
      await expect(
        page.getByRole("cell", { name: "Asha Rao", exact: true }),
      ).toBeVisible();
    },
  },
  {
    slug: "dialog",
    heading: "Dialog",
    check: async (page: import("@playwright/test").Page) => {
      await expect(
        page.getByRole("button", { name: "Open dialog" }),
      ).toBeVisible();
    },
  },
] as const;

test.describe("representative component pages", () => {
  for (const { slug, heading, check } of REPRESENTATIVE_PAGES) {
    test(`/docs/components/${slug} loads with its live preview`, async ({
      page,
    }) => {
      await gotoStable(page, `/docs/components/${slug}`);
      await expect(
        page.getByRole("heading", { level: 1, name: heading, exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { level: 2, name: "Preview" }),
      ).toBeVisible();
      await check(page);
    });
  }
});

test.describe("icons", () => {
  test("/docs/icons shows the catalog count, search filters, and the Brands group shows the brand note", async ({
    page,
  }) => {
    await gotoStable(page, "/docs/icons");
    await expect(
      page.getByRole("heading", { level: 1, name: "Icon library" }),
    ).toBeVisible();
    await expect(page.getByText(/1,709 icons/).first()).toBeVisible();
    await expect(page.getByText(/1,490 animated/).first()).toBeVisible();
    await expect(page.getByText(/163 brand logos/).first()).toBeVisible();
    await expect(page.getByText(/56 PixoUI originals/).first()).toBeVisible();
    await expect(page.getByText(/Showing 96 of 1,709 icons/)).toBeVisible();

    await page.getByLabel("Search icons").fill("abacus");
    await expect(
      page.getByRole("button", { name: "Copy import for Abacus" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Copy SVG for Abacus" }),
    ).toBeVisible();
    await expect(page.getByText(/Showing \d+ of \d+ icons/)).toBeVisible();

    await page.getByLabel("Search icons").fill("");
    await page.getByLabel("Icon group").selectOption({ label: "Brands (163)" });
    await expect(
      page.getByText(/Brand logos are not covered by the MIT license/).first(),
    ).toBeVisible();
    await expect(page.getByText(/Showing 96 of 163 icons/)).toBeVisible();
    await expect(page.getByText(/Brands · Brand logo/).first()).toBeVisible();
  });
});

test.describe("interactions", () => {
  test("theme and style switch flip the root attributes", async ({ page }) => {
    await gotoStable(page, "/docs/components/button");
    const root = page.locator("html");
    await expect(root).toHaveAttribute("data-theme", "light");
    await expect(root).toHaveAttribute("data-style", "lively");

    await setTheme(page, "dark");
    await expect(
      page.getByRole("button", { name: "Dark", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");

    await setStyle(page, "quiet");
    await expect(
      page.getByRole("button", { name: "Quiet", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");

    await setTheme(page, "light");
    await setStyle(page, "lively");
  });

  test("dialog opens and closes with Escape", async ({ page }) => {
    await gotoStable(page, "/docs/components/dialog");
    await page.getByRole("button", { name: "Open dialog" }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Publish project?");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("composer send enables with text and submits", async ({ page }) => {
    await gotoStable(page, "/docs/components/chat-composer");
    const input = page.getByLabel("Message", { exact: true });
    const send = page.getByRole("button", { name: "Send message" });

    await expect(send).toBeDisabled();
    await input.fill("Hello agent");
    await expect(send).toBeEnabled();

    await send.click();
    await expect(page.getByText(/Last sent:.*Hello agent/)).toBeVisible();
    // Demo streams for ~2.4s, then returns to ready with an empty draft.
    await expect(send).toBeVisible({ timeout: 10_000 });
    await expect(send).toBeDisabled();
    await expect(input).toHaveValue("");
  });

  test("approval card deny folds into a receipt (no hold needed)", async ({
    page,
  }) => {
    await gotoStable(page, "/docs/components/approval-card");
    await expect(
      page.getByText("Update the landing headline", { exact: true }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Deny", exact: true }).click();

    const receipt = page.locator('[data-slot="approval-card-receipt"]');
    await expect(receipt).toBeVisible();
    await expect(receipt).toContainText("Denied");
    await expect(receipt).toHaveAttribute("aria-expanded", "false");

    await receipt.click();
    await expect(receipt).toHaveAttribute("aria-expanded", "true");
    await expect(
      page.getByText("The agent wants to write to two files.", {
        exact: true,
      }),
    ).toBeVisible();
  });
});

test.describe("landing page", () => {
  test("header nav, hero CTAs and stats point at real pages", async ({
    page,
  }) => {
    await gotoStable(page, "/");

    const nav = page.getByRole("navigation", { name: "Site" });
    await expect(
      nav.getByRole("link", { name: "Docs", exact: true }),
    ).toHaveAttribute("href", "/docs");
    await expect(
      nav.getByRole("link", { name: "Components", exact: true }),
    ).toHaveAttribute("href", "/docs");
    await expect(
      nav.getByRole("link", { name: "Icons", exact: true }),
    ).toHaveAttribute("href", "/docs/icons");
    await expect(
      nav.getByRole("link", { name: "GitHub", exact: true }),
    ).toHaveAttribute("href", "https://github.com/priyanshudevx/PixoUI");
    await expect(
      page.getByRole("banner").getByRole("link", { name: "Get started" }),
    ).toHaveAttribute("href", "/docs/installation");

    await expect(
      page.getByRole("link", { name: /Browse components/ }).first(),
    ).toHaveAttribute("href", "/docs");
    await expect(
      page.getByRole("link", { name: "View icons" }),
    ).toHaveAttribute("href", "/docs/icons");
    await expect(page.getByText("1,709", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Animated icons by PixilUI, MIT.").first(),
    ).toBeVisible();
  });

  test("footer columns link to real pages and icon groups deep-link", async ({
    page,
  }) => {
    await gotoStable(page, "/");
    const footer = page.getByRole("contentinfo");
    await expect(
      footer.getByRole("link", { name: "Chat composer", exact: true }),
    ).toHaveAttribute("href", "/docs/components/chat-composer");
    await expect(
      footer.getByRole("link", { name: "llms.txt", exact: true }),
    ).toHaveAttribute("href", "/llms.txt");
    await expect(
      footer.getByRole("link", { name: "GitHub", exact: true }),
    ).toHaveAttribute("href", "https://github.com/priyanshudevx/PixoUI");
    await expect(
      footer.getByText(/Animated icons by PixilUI, MIT/),
    ).toBeVisible();

    await footer.getByRole("link", { name: "AI jobs", exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/icons#group=ai-jobs$/);
    await expect(page.getByLabel("Icon group")).toHaveValue("ai-jobs");
  });

  test("copy install command copies the namespace command", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await gotoStable(page, "/");
    await expect(
      page.getByText("npx shadcn@latest add @pixoui/foundation").first(),
    ).toBeVisible();

    await page.getByRole("button", { name: "Copy install command" }).click();
    await expect(page.getByText("Copied", { exact: true })).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => navigator.clipboard.readText()))
      .toBe("npx shadcn@latest add @pixoui/foundation");
  });

  test("FAQ expands and collapses", async ({ page }) => {
    await gotoStable(page, "/");
    const question = page.getByRole("button", {
      name: "What do I need in my project?",
    });
    await expect(question).toHaveAttribute("aria-expanded", "false");
    await question.click();
    await expect(question).toHaveAttribute("aria-expanded", "true");
    await expect(
      page.getByText(/React 19 app with Tailwind CSS v4/),
    ).toBeVisible();
    await question.click();
    await expect(question).toHaveAttribute("aria-expanded", "false");
  });

  test("pricing shows Free CTA and disabled Coming soon plans", async ({
    page,
  }) => {
    await gotoStable(page, "/");
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: "Free today, more on the way",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 3, name: "Free", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 3, name: "Pro", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 3, name: "Team", exact: true }),
    ).toBeVisible();

    const freeCta = page
      .locator("section", { hasText: "Free today, more on the way" })
      .getByRole("link", { name: "Get started" });
    await expect(freeCta).toHaveAttribute("href", "/docs/installation");

    const comingSoon = page.getByRole("button", { name: "Coming soon" });
    await expect(comingSoon).toHaveCount(2);
    await expect(comingSoon.first()).toBeDisabled();
    await expect(comingSoon.nth(1)).toBeDisabled();
    await expect(
      page.getByText(/Pro and Team are not available yet/),
    ).toBeVisible();
  });

  test("accent switch flips data-accent and mobile menu opens", async ({
    page,
  }) => {
    await gotoStable(page, "/");
    await page.getByRole("button", { name: "Accent: teal" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-accent", "teal");
    await expect(
      page.getByRole("button", { name: "Accent: teal" }),
    ).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Accent: blue" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-accent", "blue");

    await page.setViewportSize({ width: 390, height: 844 });
    const menu = page.getByRole("button", { name: "Open menu" });
    await expect(menu).toBeVisible();
    await menu.click();
    const mobileNav = page.getByRole("navigation", { name: "Mobile" });
    await expect(
      mobileNav.getByRole("link", { name: "Icons", exact: true }),
    ).toBeVisible();
    await mobileNav.getByRole("link", { name: "Icons", exact: true }).click();
    await expect(page).toHaveURL(/\/docs\/icons$/);
  });
});
