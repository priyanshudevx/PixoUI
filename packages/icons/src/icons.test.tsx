import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import * as icons from "./index";
import {
  ANIMATED_ICON_COUNT,
  ArrowRightIcon,
  animatedIconNames,
  BellIcon,
  BRAND_ICON_COUNT,
  CheckIcon,
  Icon,
  IconAbacus,
  IconBrandGithub,
  iconCatalog,
  iconCategories,
  iconGroups,
  iconNames,
  loadAnimatedIconGroup,
  ORIGINAL_ICON_COUNT,
  SparkIcon,
  TOTAL_ICON_COUNT,
} from "./index";

describe("catalog shape", () => {
  it("has 1,709 unique icons: 1,490 animated + 163 brands + 56 originals", () => {
    expect(TOTAL_ICON_COUNT).toBe(1709);
    expect(ANIMATED_ICON_COUNT).toBe(1653);
    expect(BRAND_ICON_COUNT).toBe(163);
    expect(ORIGINAL_ICON_COUNT).toBe(56);
    expect(iconCatalog).toHaveLength(1709);
    expect(iconNames).toHaveLength(1709);
    expect(new Set(iconNames).size).toBe(1709);
    expect(animatedIconNames).toHaveLength(1653);
    expect(iconCatalog.filter((e) => e.brand)).toHaveLength(163);
    expect(
      iconCatalog.filter((e) => e.brand).every((e) => e.group === "Brands"),
    ).toBe(true);
    expect(iconCatalog.filter((e) => e.source === "original")).toHaveLength(56);
  });

  it("groups cover every icon exactly once", () => {
    expect(iconGroups).toHaveLength(27);
    expect(iconGroups.reduce((sum, g) => sum + g.count, 0)).toBe(1709);
    const categorised = iconCategories.flatMap((c) => c.icons);
    expect(categorised).toHaveLength(1709);
    expect(new Set(categorised).size).toBe(1709);
    for (const entry of iconCatalog) {
      expect(entry.keywords.length, entry.id).toBeGreaterThan(0);
      expect(entry.component.length, entry.id).toBeGreaterThan(0);
    }
  });

  it("exports a named component for every catalog icon", () => {
    for (const entry of iconCatalog) {
      const component = (icons as Record<string, unknown>)[entry.component];
      expect(typeof component, entry.component).toBe("function");
    }
    // Legacy names from the original 120-icon set keep working.
    for (const component of [SparkIcon, ArrowRightIcon, CheckIcon, BellIcon]) {
      expect(renderToStaticMarkup(createElement(component))).toContain(
        'viewBox="0 0 24 24"',
      );
    }
  });

  it("has no duplicate animated artwork", async () => {
    const bodies = new Set<string>();
    for (const group of iconGroups) {
      if (group.slug === "pixoui-originals") continue;
      const data = await loadAnimatedIconGroup(group.slug);
      expect(Object.keys(data), group.slug).toHaveLength(group.count);
      for (const [id, icon] of Object.entries(data)) {
        expect(icon.css, id).toContain(`.pxi-${id}`);
        expect(icon.body, id).toContain("<path");
        expect(icon.body, id).not.toContain("<script");
        bodies.add(`${icon.css}\n${icon.body}`);
      }
    }
    expect(bodies.size).toBe(1653);
  });
});

describe("rendering", () => {
  it("renders animated, brand and original icons as 24-grid currentColor svgs", () => {
    for (const name of ["abacus", "brand-github", "bell", "arrow-right"]) {
      const html = renderToStaticMarkup(
        createElement(Icon, { name: name as never }),
      );
      expect(html, name).toContain('viewBox="0 0 24 24"');
      expect(html, name).toContain('stroke="currentColor"');
      expect(html, name).toContain('stroke-linecap="round"');
      expect(html, name).toContain('aria-hidden="true"');
      expect(html, name).toContain(`data-icon="${name}"`);
    }
  });

  it("animated icons carry their hover css; still freezes them", () => {
    const html = renderToStaticMarkup(createElement(IconAbacus));
    expect(html).toContain(".pxi-abacus");
    expect(html).toContain("prefers-reduced-motion");
    expect(html).toContain('class="pxi pxi-abacus"');

    const still = renderToStaticMarkup(
      createElement(IconAbacus, { still: true }),
    );
    expect(still).toContain("data-pxi-still");
    expect(still).toContain("animation:none!important");
  });

  it("honours size, className and title", () => {
    const html = renderToStaticMarkup(
      createElement(IconBrandGithub, {
        size: 16,
        className: "shrink-0",
        title: "GitHub",
      }),
    );
    expect(html).toContain('width="16"');
    expect(html).toContain('class="pxi pxi-brand-github shrink-0"');
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="GitHub"');
    expect(html).not.toContain('aria-hidden="true"');
  });

  it("original icons keep their motion behaviour", () => {
    const html = renderToStaticMarkup(createElement(BellIcon));
    expect(html).toContain('data-animated="swing"');
    const still = renderToStaticMarkup(
      createElement(BellIcon, { still: true }),
    );
    expect(still).not.toContain("data-animated");
  });
});
