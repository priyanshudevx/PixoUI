// layout icons: original geometry on the 24px grid (see ../types.ts).
import { createIcon } from "../create-icon";
import type { IconDefinition } from "../types";
import { c, dot, p, pg, r } from "./shared";

export const layoutDefinitions = {
  home: {
    category: "layout",
    animation: "pulse",
    keywords: ["house", "main", "dashboard"],
    elements: [
      p("M4.2 11L12 4l7.8 7"),
      p("M6.6 9.4V20h10.8V9.4"),
      p("M10.2 20v-5h3.6v5"),
    ],
  },
  grid: {
    category: "layout",
    animation: "pulse",
    keywords: ["apps", "tiles", "layout", "blocks"],
    elements: [
      r(4, 4, 7, 7, 1.6),
      r(13, 4, 7, 7, 1.6),
      r(4, 13, 7, 7, 1.6),
      r(13, 13, 7, 7, 1.6),
    ],
  },
  list: {
    category: "layout",
    animation: "slide-right",
    keywords: ["rows", "items", "menu", "lines"],
    elements: [
      p("M9.5 6H20"),
      p("M9.5 12H20"),
      p("M9.5 18H20"),
      dot(5, 6, 1.2),
      dot(5, 12, 1.2),
      dot(5, 18, 1.2),
    ],
  },
  "layout-sidebar": {
    category: "layout",
    keywords: ["panel", "columns", "navigation"],
    elements: [r(4, 4.5, 16, 15, 2), p("M9.8 4.5v15")],
  },
  "layout-rows": {
    category: "layout",
    keywords: ["header", "rows", "sections"],
    elements: [r(4, 4.5, 16, 15, 2), p("M4 9.8h16")],
  },
  menu: {
    category: "layout",
    animation: "slide-right",
    keywords: ["hamburger", "navigation", "lines"],
    elements: [p("M4.5 7h15"), p("M4.5 12h15"), p("M4.5 17h15")],
  },
  "more-horizontal": {
    category: "layout",
    animation: "pulse",
    keywords: ["dots", "options", "overflow"],
    elements: [dot(5.5, 12, 1.5), dot(12, 12, 1.5), dot(18.5, 12, 1.5)],
  },
  "more-vertical": {
    category: "layout",
    animation: "pulse",
    keywords: ["dots", "options", "overflow"],
    elements: [dot(12, 5.5, 1.5), dot(12, 12, 1.5), dot(12, 18.5, 1.5)],
  },
  layers: {
    category: "layout",
    animation: "bob-up",
    keywords: ["stack", "sheets", "depth"],
    elements: [
      p("M12 3.8l8.5 4.2-8.5 4.2L3.5 8z"),
      p("M4.3 12.6L12 16.4l7.7-3.8"),
      p("M4.3 16.4L12 20.2l7.7-3.8"),
    ],
  },
  book: {
    category: "layout",
    animation: "pulse",
    keywords: ["read", "docs", "guide", "open"],
    elements: [
      p(
        "M12 6.6C10.1 4.9 7.1 4.6 4.6 5.1v13.4c2.5-.5 5.5-.2 7.4 1.5 1.9-1.7 4.9-2 7.4-1.5V5.1C16.9 4.6 13.9 4.9 12 6.6z",
      ),
      p("M12 6.6V20"),
    ],
  },
  compass: {
    category: "layout",
    animation: "rotate",
    keywords: ["explore", "navigate", "direction"],
    elements: [c(12, 12, 8.5), pg("15.6,8.4 13.4,13.4 8.4,15.6 10.6,10.6")],
  },
  sun: {
    category: "layout",
    animation: "rotate",
    keywords: ["light", "bright", "day", "theme"],
    elements: [
      c(12, 12, 3.8),
      p("M12 3v2.4"),
      p("M12 18.6V21"),
      p("M3 12h2.4"),
      p("M18.6 12H21"),
      p("M5.6 5.6l1.7 1.7"),
      p("M16.7 16.7l1.7 1.7"),
      p("M18.4 5.6l-1.7 1.7"),
      p("M7.3 16.7l-1.7 1.7"),
    ],
  },
  moon: {
    category: "layout",
    animation: "swing",
    keywords: ["dark", "night", "theme", "sleep"],
    elements: [p("M20 15.4A8.4 8.4 0 1 1 8.6 4a6.9 6.9 0 0 0 11.4 11.4z")],
  },
  zap: {
    category: "layout",
    animation: "pulse",
    keywords: ["lightning", "fast", "energy", "bolt"],
    elements: [pg("13.2,3.2 5.6,13.4 11,13.4 9.9,20.8 18.4,10.4 12.8,10.4")],
  },
} as const satisfies Record<string, IconDefinition>;

export const HomeIcon = createIcon("home", layoutDefinitions.home);
export const GridIcon = createIcon("grid", layoutDefinitions.grid);
export const ListIcon = createIcon("list", layoutDefinitions.list);
export const LayoutSidebarIcon = createIcon(
  "layout-sidebar",
  layoutDefinitions["layout-sidebar"],
);
export const LayoutRowsIcon = createIcon(
  "layout-rows",
  layoutDefinitions["layout-rows"],
);
export const MenuIcon = createIcon("menu", layoutDefinitions.menu);
export const MoreHorizontalIcon = createIcon(
  "more-horizontal",
  layoutDefinitions["more-horizontal"],
);
export const MoreVerticalIcon = createIcon(
  "more-vertical",
  layoutDefinitions["more-vertical"],
);
export const LayersIcon = createIcon("layers", layoutDefinitions.layers);
export const BookIcon = createIcon("book", layoutDefinitions.book);
export const CompassIcon = createIcon("compass", layoutDefinitions.compass);
export const SunIcon = createIcon("sun", layoutDefinitions.sun);
export const MoonIcon = createIcon("moon", layoutDefinitions.moon);
export const ZapIcon = createIcon("zap", layoutDefinitions.zap);
