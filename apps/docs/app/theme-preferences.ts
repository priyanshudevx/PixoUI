/**
 * Theme / style / accent preferences for the docs site.
 *
 * The root element's data-theme / data-style / data-accent attributes are
 * what the foundation tokens key off. Choices persist in localStorage;
 * on a first visit the theme follows prefers-color-scheme. The init
 * script below runs before first paint (injected by the root layout) so
 * a returning visitor never sees a flash of the wrong theme — it works
 * the same under the static export because it is plain inline JS with
 * no server state.
 */

export type Theme = "light" | "dark";
export type Style = "lively" | "quiet";

export const ACCENTS = [
  "blue",
  "indigo",
  "purple",
  "pink",
  "orange",
  "yellow",
  "green",
  "teal",
  "ink",
] as const;

export type Accent = (typeof ACCENTS)[number];

export const THEME_STORAGE_KEY = "pixoui-theme";
export const STYLE_STORAGE_KEY = "pixoui-style";
export const ACCENT_STORAGE_KEY = "pixoui-accent";

export function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark";
}

export function isStyle(value: string | null): value is Style {
  return value === "lively" || value === "quiet";
}

export function isAccent(value: string | null): value is Accent {
  return value !== null && (ACCENTS as readonly string[]).includes(value);
}

/** Persist one preference; storage can throw (private mode, quotas). */
export function persistPreference(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The attribute still applies for this session.
  }
}

export function readPreference(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Pre-paint init: restore stored preferences, else respect
 * prefers-color-scheme for the theme (style/accent keep their lively /
 * blue defaults). Keep this dependency-free and defensive — it runs
 * before hydration on every page, including the static export.
 */
export const themeInitScript = `(function () {
  var root = document.documentElement;
  function stored(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }
  var theme = stored(${JSON.stringify(THEME_STORAGE_KEY)});
  if (theme !== "light" && theme !== "dark") {
    theme =
      window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  }
  var style = stored(${JSON.stringify(STYLE_STORAGE_KEY)});
  if (style !== "lively" && style !== "quiet") style = "lively";
  var accent = stored(${JSON.stringify(ACCENT_STORAGE_KEY)});
  if (${JSON.stringify(ACCENTS)}.indexOf(accent) === -1) accent = "blue";
  root.dataset.theme = theme;
  root.dataset.style = style;
  root.dataset.accent = accent;
  root.style.colorScheme = theme;
})();`;
