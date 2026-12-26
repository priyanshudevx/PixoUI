"use client";

import { IconMoon, IconSun } from "@pixoui/icons";
import { Button } from "@pixoui/ui";
import { useEffect, useState } from "react";

export type Theme = "light" | "dark";
export type Style = "lively" | "quiet";

/**
 * Theme (light/dark) + style (lively/quiet) state shared by the site
 * header, the docs sidebar and the landing theme section. The source of
 * truth is the root element's data-theme / data-style attributes, which
 * is what the foundation tokens key off; every switch reads them on
 * mount and observes them afterwards, so all instances stay in sync no
 * matter which one was clicked.
 */
function useThemeStyle() {
  const [theme, setTheme] = useState<Theme>("light");
  const [style, setStyle] = useState<Style>("lively");

  useEffect(() => {
    const root = document.documentElement;
    function sync() {
      if (root.dataset.theme === "dark" || root.dataset.theme === "light") {
        setTheme(root.dataset.theme);
      }
      if (root.dataset.style === "quiet" || root.dataset.style === "lively") {
        setStyle(root.dataset.style);
      }
    }
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme", "data-style"],
    });
    return () => observer.disconnect();
  }, []);

  function applyTheme(next: Theme) {
    document.documentElement.dataset.theme = next;
    setTheme(next);
  }

  function applyStyle(next: Style) {
    document.documentElement.dataset.style = next;
    setStyle(next);
  }

  return { theme, style, applyTheme, applyStyle };
}

const focusClasses =
  "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]";

/**
 * Pill-shaped light/dark toggle for the site header: sun and moon in a
 * muted track, the active side highlighted as a raised circle.
 */
export function ThemePillToggle() {
  const { theme, applyTheme } = useThemeStyle();

  const options = [
    { value: "light", label: "Light", Icon: IconSun },
    { value: "dark", label: "Dark", Icon: IconMoon },
  ] as const;

  return (
    <fieldset
      aria-label="Theme"
      className="m-0 flex min-w-0 shrink-0 items-center gap-0.5 rounded-full border border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-surface-muted)] p-0.5"
    >
      {options.map(({ value, label, Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            aria-label={label}
            title={`${label} theme`}
            aria-pressed={active}
            onClick={() => applyTheme(value)}
            className={`flex size-10 cursor-pointer sm:size-8 items-center justify-center rounded-full transition-colors duration-[var(--pixoui-duration-hover-in)] ${focusClasses} ${
              active
                ? "bg-[var(--pixoui-surface)] text-[var(--pixoui-foreground)] shadow-[var(--pixoui-shadow-resting)] ring-1 ring-[var(--pixoui-border-subtle)]"
                : "text-[var(--pixoui-text-muted)] hover:text-[var(--pixoui-foreground)]"
            }`}
          >
            <Icon size={16} aria-hidden="true" />
          </button>
        );
      })}
    </fieldset>
  );
}

/** Lively/quiet style switch (docs sidebar, mobile menu, theme section). */
export function StyleSwitch() {
  const { style, applyStyle } = useThemeStyle();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        size="sm"
        className="min-h-11 sm:min-h-0"
        variant={style === "lively" ? "primary" : "secondary"}
        aria-pressed={style === "lively"}
        onClick={() => applyStyle("lively")}
      >
        Lively
      </Button>
      <Button
        size="sm"
        className="min-h-11 sm:min-h-0"
        variant={style === "quiet" ? "primary" : "secondary"}
        aria-pressed={style === "quiet"}
        onClick={() => applyStyle("quiet")}
      >
        Quiet
      </Button>
    </div>
  );
}

/** Full theme + style switch, used in the landing theme section. */
export function ThemeStyleSwitch() {
  const { theme, style, applyTheme, applyStyle } = useThemeStyle();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        size="sm"
        variant={theme === "light" ? "primary" : "secondary"}
        aria-pressed={theme === "light"}
        onClick={() => applyTheme("light")}
      >
        Light
      </Button>
      <Button
        size="sm"
        variant={theme === "dark" ? "primary" : "secondary"}
        aria-pressed={theme === "dark"}
        onClick={() => applyTheme("dark")}
      >
        Dark
      </Button>
      <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />
      <Button
        size="sm"
        className="min-h-11 sm:min-h-0"
        variant={style === "lively" ? "primary" : "secondary"}
        aria-pressed={style === "lively"}
        onClick={() => applyStyle("lively")}
      >
        Lively
      </Button>
      <Button
        size="sm"
        className="min-h-11 sm:min-h-0"
        variant={style === "quiet" ? "primary" : "secondary"}
        aria-pressed={style === "quiet"}
        onClick={() => applyStyle("quiet")}
      >
        Quiet
      </Button>
    </div>
  );
}
