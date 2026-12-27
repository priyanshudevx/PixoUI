"use client";

import { IconMoon, IconSun } from "@pixoui/icons";
import { Button } from "@pixoui/ui";
import { useEffect, useState } from "react";
import {
  ACCENT_STORAGE_KEY,
  isAccent,
  isStyle,
  isTheme,
  persistPreference,
  readPreference,
  STYLE_STORAGE_KEY,
  type Style,
  THEME_STORAGE_KEY,
  type Theme,
} from "./theme-preferences";

export type { Style, Theme } from "./theme-preferences";

/**
 * Theme (light/dark) + style (lively/quiet) state shared by the site
 * header, the docs sidebar and the landing theme section. The source of
 * truth is the root element's data-theme / data-style attributes, which
 * the pre-paint init script sets from localStorage (or
 * prefers-color-scheme) before hydration; every switch reads them on
 * mount and observes them afterwards, so all instances stay in sync no
 * matter which one was clicked. Choices persist to localStorage and
 * sync across tabs via the storage event; until the visitor picks a
 * theme themselves, live OS colour-scheme changes are followed.
 */
function useThemeStyle() {
  const [theme, setTheme] = useState<Theme>("light");
  const [style, setStyle] = useState<Style>("lively");

  useEffect(() => {
    const root = document.documentElement;
    function sync() {
      if (isTheme(root.dataset.theme ?? null)) {
        setTheme(root.dataset.theme as Theme);
      }
      if (isStyle(root.dataset.style ?? null)) {
        setStyle(root.dataset.style as Style);
      }
    }
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["data-theme", "data-style"],
    });

    // Another tab changed a preference: mirror it here (the accent
    // switch observes data-accent itself).
    function onStorage(event: StorageEvent) {
      if (event.key === THEME_STORAGE_KEY && isTheme(event.newValue)) {
        root.dataset.theme = event.newValue;
        root.style.colorScheme = event.newValue;
      } else if (event.key === STYLE_STORAGE_KEY && isStyle(event.newValue)) {
        root.dataset.style = event.newValue;
      } else if (event.key === ACCENT_STORAGE_KEY && isAccent(event.newValue)) {
        root.dataset.accent = event.newValue;
      }
    }
    window.addEventListener("storage", onStorage);

    // No stored choice yet: follow the OS if it flips mid-session.
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function onMediaChange(event: MediaQueryListEvent) {
      if (!isTheme(readPreference(THEME_STORAGE_KEY))) {
        const next: Theme = event.matches ? "dark" : "light";
        root.dataset.theme = next;
        root.style.colorScheme = next;
      }
    }
    media.addEventListener("change", onMediaChange);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", onStorage);
      media.removeEventListener("change", onMediaChange);
    };
  }, []);

  function applyTheme(next: Theme) {
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    persistPreference(THEME_STORAGE_KEY, next);
    setTheme(next);
  }

  function applyStyle(next: Style) {
    document.documentElement.dataset.style = next;
    persistPreference(STYLE_STORAGE_KEY, next);
    setStyle(next);
  }

  return { theme, style, applyTheme, applyStyle };
}

const focusClasses =
  "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]";

/**
 * Pill-shaped light/dark toggle for the site header: sun and moon in a
 * muted track, the active side highlighted as a raised circle. The
 * buttons carry a 44px touch area below lg while the visible circle
 * stays 40px (32px on desktop).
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
      className="m-0 flex min-w-0 shrink-0 items-center rounded-full border border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-surface-muted)] p-0"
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
            className={`flex size-11 cursor-pointer items-center justify-center rounded-full lg:size-9 ${focusClasses}`}
          >
            <span
              aria-hidden="true"
              className={`flex size-10 items-center justify-center rounded-full transition-colors duration-[var(--pixoui-duration-hover-in)] lg:size-8 ${
                active
                  ? "bg-[var(--pixoui-surface)] text-[var(--pixoui-foreground)] shadow-[var(--pixoui-shadow-resting)] ring-1 ring-[var(--pixoui-border-subtle)]"
                  : "text-[var(--pixoui-text-muted)] hover:text-[var(--pixoui-foreground)]"
              }`}
            >
              <Icon size={16} aria-hidden="true" />
            </span>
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
        className="min-h-11 lg:min-h-0"
        variant={style === "lively" ? "primary" : "secondary"}
        aria-pressed={style === "lively"}
        onClick={() => applyStyle("lively")}
      >
        Lively
      </Button>
      <Button
        size="sm"
        className="min-h-11 lg:min-h-0"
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
        className="min-h-11 lg:min-h-0"
        variant={theme === "light" ? "primary" : "secondary"}
        aria-pressed={theme === "light"}
        onClick={() => applyTheme("light")}
      >
        Light
      </Button>
      <Button
        size="sm"
        className="min-h-11 lg:min-h-0"
        variant={theme === "dark" ? "primary" : "secondary"}
        aria-pressed={theme === "dark"}
        onClick={() => applyTheme("dark")}
      >
        Dark
      </Button>
      <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />
      <Button
        size="sm"
        className="min-h-11 lg:min-h-0"
        variant={style === "lively" ? "primary" : "secondary"}
        aria-pressed={style === "lively"}
        onClick={() => applyStyle("lively")}
      >
        Lively
      </Button>
      <Button
        size="sm"
        className="min-h-11 lg:min-h-0"
        variant={style === "quiet" ? "primary" : "secondary"}
        aria-pressed={style === "quiet"}
        onClick={() => applyStyle("quiet")}
      >
        Quiet
      </Button>
    </div>
  );
}
