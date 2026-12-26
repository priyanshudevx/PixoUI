// arrows icons: original geometry on the 24px grid (see ../types.ts).
import { createIcon } from "../create-icon";
import type { IconDefinition } from "../types";
import { p } from "./shared";

export const arrowsDefinitions = {
  "arrow-right": {
    category: "arrows",
    animation: "slide-right",
    keywords: ["next", "forward"],
    elements: [p("M4 12h15"), p("M13.5 6l6 6-6 6")],
  },
  "arrow-left": {
    category: "arrows",
    animation: "slide-left",
    keywords: ["back", "previous"],
    elements: [p("M20 12H5"), p("M10.5 6l-6 6 6 6")],
  },
  "arrow-up": {
    category: "arrows",
    animation: "slide-up",
    keywords: ["top"],
    elements: [p("M12 20V5"), p("M6 10.5l6-6 6 6")],
  },
  "arrow-down": {
    category: "arrows",
    animation: "slide-down",
    keywords: ["bottom"],
    elements: [p("M12 4v15"), p("M6 13.5l6 6 6-6")],
  },
  "arrow-up-right": {
    category: "arrows",
    animation: "nudge",
    keywords: ["diagonal", "northeast"],
    elements: [p("M6 18L18 6"), p("M9.5 6H18v8.5")],
  },
  "arrow-down-right": {
    category: "arrows",
    animation: "slide-down",
    keywords: ["diagonal", "southeast"],
    elements: [p("M6 6l12 12"), p("M18 9.5V18H9.5")],
  },
  "chevron-right": {
    category: "arrows",
    animation: "slide-right",
    keywords: ["next", "expand"],
    elements: [p("M9.5 5l7 7-7 7")],
  },
  "chevron-left": {
    category: "arrows",
    animation: "slide-left",
    keywords: ["back", "collapse"],
    elements: [p("M14.5 5l-7 7 7 7")],
  },
  "chevron-up": {
    category: "arrows",
    animation: "slide-up",
    keywords: ["collapse"],
    elements: [p("M5 14.5l7-7 7 7")],
  },
  "chevron-down": {
    category: "arrows",
    animation: "slide-down",
    keywords: ["expand", "dropdown"],
    elements: [p("M5 9.5l7 7 7-7")],
  },
  "chevrons-right": {
    category: "arrows",
    animation: "slide-right",
    keywords: ["fast", "forward", "double"],
    elements: [p("M5.5 5l7 7-7 7"), p("M12.5 5l7 7-7 7")],
  },
  "chevrons-left": {
    category: "arrows",
    animation: "slide-left",
    keywords: ["rewind", "double"],
    elements: [p("M11.5 5l-7 7 7 7"), p("M18.5 5l-7 7 7 7")],
  },
  move: {
    category: "arrows",
    animation: "scale",
    keywords: ["drag", "reorder", "pan"],
    elements: [
      p("M12 3.5v17"),
      p("M3.5 12h17"),
      p("M8.8 6.7L12 3.5l3.2 3.2"),
      p("M8.8 17.3L12 20.5l3.2-3.2"),
      p("M6.7 8.8L3.5 12l3.2 3.2"),
      p("M17.3 8.8l3.2 3.2-3.2 3.2"),
    ],
  },
  expand: {
    category: "arrows",
    animation: "scale",
    keywords: ["maximize", "fullscreen", "grow"],
    elements: [
      p("M9 4H4v5"),
      p("M4.5 4.5L10 10"),
      p("M15 4h5v5"),
      p("M19.5 4.5L14 10"),
      p("M9 20H4v-5"),
      p("M4.5 19.5L10 14"),
      p("M15 20h5v-5"),
      p("M19.5 19.5L14 14"),
    ],
  },
  shrink: {
    category: "arrows",
    animation: "scale",
    keywords: ["minimize", "collapse"],
    elements: [
      p("M4 9.5h5.5V4"),
      p("M20 9.5h-5.5V4"),
      p("M4 14.5h5.5V20"),
      p("M20 14.5h-5.5V20"),
    ],
  },
  "external-link": {
    category: "arrows",
    animation: "nudge",
    keywords: ["open", "new", "window", "out"],
    elements: [
      p("M10.5 5H6.5a2 2 0 0 0-2 2v10.5a2 2 0 0 0 2 2H17a2 2 0 0 0 2-2v-4"),
      p("M14 4h6v6"),
      p("M19.5 4.5L11 13"),
    ],
  },
} as const satisfies Record<string, IconDefinition>;

export const ArrowRightIcon = createIcon(
  "arrow-right",
  arrowsDefinitions["arrow-right"],
);
export const ArrowLeftIcon = createIcon(
  "arrow-left",
  arrowsDefinitions["arrow-left"],
);
export const ArrowUpIcon = createIcon(
  "arrow-up",
  arrowsDefinitions["arrow-up"],
);
export const ArrowDownIcon = createIcon(
  "arrow-down",
  arrowsDefinitions["arrow-down"],
);
export const ArrowUpRightIcon = createIcon(
  "arrow-up-right",
  arrowsDefinitions["arrow-up-right"],
);
export const ArrowDownRightIcon = createIcon(
  "arrow-down-right",
  arrowsDefinitions["arrow-down-right"],
);
export const ChevronRightIcon = createIcon(
  "chevron-right",
  arrowsDefinitions["chevron-right"],
);
export const ChevronLeftIcon = createIcon(
  "chevron-left",
  arrowsDefinitions["chevron-left"],
);
export const ChevronUpIcon = createIcon(
  "chevron-up",
  arrowsDefinitions["chevron-up"],
);
export const ChevronDownIcon = createIcon(
  "chevron-down",
  arrowsDefinitions["chevron-down"],
);
export const ChevronsRightIcon = createIcon(
  "chevrons-right",
  arrowsDefinitions["chevrons-right"],
);
export const ChevronsLeftIcon = createIcon(
  "chevrons-left",
  arrowsDefinitions["chevrons-left"],
);
export const MoveIcon = createIcon("move", arrowsDefinitions.move);
export const ExpandIcon = createIcon("expand", arrowsDefinitions.expand);
export const ShrinkIcon = createIcon("shrink", arrowsDefinitions.shrink);
export const ExternalLinkIcon = createIcon(
  "external-link",
  arrowsDefinitions["external-link"],
);
