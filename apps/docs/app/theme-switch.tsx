"use client";

import { Button } from "@pixoui/ui";
import { useEffect, useState } from "react";

export type Theme = "light" | "dark";
export type Style = "lively" | "quiet";

/**
 * Theme (light/dark) + style (lively/quiet) switch shared by the home
 * showcase and the docs pages. The source of truth is the root element's
 * data-theme / data-style attributes, which is what the foundation tokens
 * key off; the switch reads them on mount so it stays correct across
 * client-side navigation, and writes them on click.
 */
export function ThemeStyleSwitch() {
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
    // Several switches can be on one page (header, mobile menu, theme
    // section); observing the root attributes keeps every instance's
    // pressed state in sync no matter which one was clicked.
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
        variant={style === "lively" ? "primary" : "secondary"}
        aria-pressed={style === "lively"}
        onClick={() => applyStyle("lively")}
      >
        Lively
      </Button>
      <Button
        size="sm"
        variant={style === "quiet" ? "primary" : "secondary"}
        aria-pressed={style === "quiet"}
        onClick={() => applyStyle("quiet")}
      >
        Quiet
      </Button>
    </div>
  );
}
