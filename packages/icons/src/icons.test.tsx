import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import * as icons from "./index";
import {
  ArrowRightIcon,
  animatedIconNames,
  BellIcon,
  CheckIcon,
  Icon,
  iconCategories,
  iconDefinitions,
  iconMotionCss,
  iconNames,
  MinusIcon,
  SparkIcon,
} from "./index";

function toComponentName(name: string): string {
  return `${name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")}Icon`;
}

describe("icon set shape", () => {
  it("has 120 unique icons across 9 categories", () => {
    expect(iconNames).toHaveLength(120);
    expect(new Set(iconNames).size).toBe(120);
    expect(iconCategories).toHaveLength(9);
    const categorised = iconCategories.flatMap((category) => category.icons);
    expect(categorised).toHaveLength(120);
    expect(new Set(categorised).size).toBe(120);
    for (const category of iconCategories) {
      expect(category.icons.length).toBeGreaterThanOrEqual(12);
      for (const name of category.icons) {
        expect(iconDefinitions[name].category).toBe(category.id);
      }
    }
  });

  it("exports a named component for every icon, plus the generic Icon", () => {
    const exported = Object.keys(icons).filter(
      (key) => key.endsWith("Icon") && key !== "Icon",
    );
    expect(exported).toHaveLength(120);
    for (const name of iconNames) {
      const component = (icons as Record<string, unknown>)[
        toComponentName(name)
      ];
      expect(typeof component, toComponentName(name)).toBe("function");
    }
  });

  it("keeps the original three exports working", () => {
    for (const component of [SparkIcon, ArrowRightIcon, CheckIcon]) {
      expect(renderToStaticMarkup(createElement(component))).toContain(
        'viewBox="0 0 24 24"',
      );
    }
  });

  it("has no duplicate geometry", () => {
    const shapes = iconNames.map((name) =>
      JSON.stringify(iconDefinitions[name].elements),
    );
    expect(new Set(shapes).size).toBe(120);
  });

  it("keeps every coordinate inside the 24px grid", () => {
    for (const name of iconNames) {
      const { elements } = iconDefinitions[name];
      expect(elements.length, name).toBeGreaterThan(0);
      for (const element of elements) {
        if (element.tag === "path" || element.tag === "polygon") {
          const numbers = (element.tag === "path" ? element.d : element.points)
            .match(/-?\d*\.?\d+/g)
            ?.map(Number);
          for (const value of numbers ?? []) {
            // Absolute coords sit in 0..24; relative deltas and arc flags
            // are smaller. Anything beyond this band is a drawing mistake.
            expect(
              value,
              `${name}: ${JSON.stringify(element)}`,
            ).toBeGreaterThanOrEqual(-14);
            expect(
              value,
              `${name}: ${JSON.stringify(element)}`,
            ).toBeLessThanOrEqual(24);
          }
        } else {
          for (const [key, value] of Object.entries(element)) {
            if (typeof value === "number") {
              expect(value, `${name}.${key}`).toBeGreaterThanOrEqual(0);
              expect(value, `${name}.${key}`).toBeLessThanOrEqual(24);
            }
          }
        }
      }
    }
  });
});

describe("rendering", () => {
  it("renders every icon as a 24 grid, 1.5 stroke, currentColor svg", () => {
    for (const name of iconNames) {
      const html = renderToStaticMarkup(createElement(Icon, { name }));
      expect(html, name).toContain('viewBox="0 0 24 24"');
      expect(html, name).toContain('stroke="currentColor"');
      expect(html, name).toContain('stroke-width="1.5"');
      expect(html, name).toContain('stroke-linecap="round"');
      expect(html, name).toContain('stroke-linejoin="round"');
      expect(html, name).toContain('aria-hidden="true"');
      expect(html, name).toContain(`data-icon="${name}"`);
    }
  });

  it("honours size, className and svg prop overrides", () => {
    const html = renderToStaticMarkup(
      createElement(ArrowRightIcon, {
        size: 16,
        className: "shrink-0",
        strokeWidth: 2,
      }),
    );
    expect(html).toContain('width="16"');
    expect(html).toContain('height="16"');
    expect(html).toContain('class="pixoui-icon shrink-0"');
    expect(html).toContain('stroke-width="2"');
  });

  it("renders role=img with a <title> when title is set", () => {
    const html = renderToStaticMarkup(
      createElement(BellIcon, { title: "Notifications" }),
    );
    expect(html).toContain('role="img"');
    expect(html).toContain("<title>Notifications</title>");
    expect(html).not.toContain('aria-hidden="true"');
  });
});

describe("hover motion", () => {
  it("marks animated icons and injects the motion stylesheet once per icon", () => {
    expect(animatedIconNames.length).toBeGreaterThanOrEqual(100);
    const html = renderToStaticMarkup(createElement(BellIcon));
    expect(html).toContain('data-animated="swing"');
    expect(html).toContain("prefers-reduced-motion");
  });

  it("still freezes motion and skips the stylesheet", () => {
    const html = renderToStaticMarkup(createElement(BellIcon, { still: true }));
    expect(html).not.toContain("data-animated");
    expect(html).not.toContain("<style");
  });

  it("leaves static icons without data-animated", () => {
    const html = renderToStaticMarkup(createElement(MinusIcon));
    expect(html).not.toContain("data-animated");
  });

  it("motion css covers hover triggers and reduced motion", () => {
    expect(iconMotionCss).toContain(":is(button,a,[data-icon-hover]):hover");
    expect(iconMotionCss).toContain(":is(button,a):focus-visible");
    expect(iconMotionCss).toContain("@media (prefers-reduced-motion:reduce)");
    for (const name of animatedIconNames) {
      const kind = iconDefinitions[name].animation;
      expect(iconMotionCss, `${name} (${kind})`).toContain(
        `data-animated="${kind}"`,
      );
    }
  });
});
