// actions icons: original geometry on the 24px grid (see ../types.ts).
import { createIcon } from "../create-icon";
import type { IconDefinition } from "../types";
import { c, dot, p, r } from "./shared";

export const actionsDefinitions = {
  plus: {
    category: "actions",
    animation: "rotate",
    keywords: ["add", "new", "create"],
    elements: [p("M12 5v14"), p("M5 12h14")],
  },
  minus: {
    category: "actions",
    keywords: ["remove", "subtract"],
    elements: [p("M5 12h14")],
  },
  x: {
    category: "actions",
    animation: "rotate",
    keywords: ["close", "cancel", "delete"],
    elements: [p("M6 6l12 12"), p("M18 6L6 18")],
  },
  check: {
    category: "actions",
    animation: "draw",
    keywords: ["done", "tick", "confirm"],
    elements: [p("M4.5 12.5l5 5L19.5 7")],
  },
  search: {
    category: "actions",
    animation: "nudge",
    keywords: ["find", "magnify", "lookup"],
    elements: [c(11, 11, 6.5), p("M15.8 15.8L20.5 20.5")],
  },
  settings: {
    category: "actions",
    animation: "rotate",
    keywords: ["gear", "preferences", "cog"],
    elements: [
      c(12, 12, 6.3),
      c(12, 12, 2.7),
      p("M12 2.8v2.6"),
      p("M12 18.6v2.6"),
      p("M2.8 12h2.6"),
      p("M18.6 12h2.6"),
      p("M5.5 5.5l1.8 1.8"),
      p("M16.7 16.7l1.8 1.8"),
      p("M18.5 5.5l-1.8 1.8"),
      p("M7.3 16.7l-1.8 1.8"),
    ],
  },
  sliders: {
    category: "actions",
    keywords: ["adjust", "tune", "controls", "filters"],
    elements: [
      p("M3.5 7h9.5"),
      p("M17 7h3.5"),
      c(15, 7, 2),
      p("M3.5 12h3.5"),
      p("M11 12h9.5"),
      c(9, 12, 2),
      p("M3.5 17h10.5"),
      p("M18 17h2.5"),
      c(16, 17, 2),
    ],
  },
  edit: {
    category: "actions",
    animation: "wiggle",
    keywords: ["pencil", "write", "rename"],
    elements: [
      p("M4.5 19.5l1-4L16.3 4.7a2.1 2.1 0 0 1 3 3L8.5 18.5l-4 1z"),
      p("M14.3 6.7l3 3"),
    ],
  },
  trash: {
    category: "actions",
    animation: "wiggle",
    keywords: ["delete", "remove", "bin"],
    elements: [
      p("M4.5 6.5h15"),
      p("M9.5 6.5V4.8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.7"),
      p("M6 6.5l.9 12.2a1.6 1.6 0 0 0 1.6 1.5h7a1.6 1.6 0 0 0 1.6-1.5L18 6.5"),
      p("M10 10.5v6"),
      p("M14 10.5v6"),
    ],
  },
  copy: {
    category: "actions",
    animation: "nudge",
    keywords: ["duplicate", "clipboard"],
    elements: [
      r(8.5, 8.5, 11, 11, 2),
      p(
        "M16.5 8.5v-2.7a1.8 1.8 0 0 0-1.8-1.8H6.3a1.8 1.8 0 0 0-1.8 1.8v8.4a1.8 1.8 0 0 0 1.8 1.8h2.2",
      ),
    ],
  },
  download: {
    category: "actions",
    animation: "bob-down",
    keywords: ["save", "install", "get"],
    elements: [
      p("M12 4v10.5"),
      p("M6.8 10.2L12 15.4l5.2-5.2"),
      p("M4.5 20h15"),
    ],
  },
  upload: {
    category: "actions",
    animation: "bob-up",
    keywords: ["share", "send", "import"],
    elements: [p("M12 14.5V4"), p("M6.8 9.2L12 4l5.2 5.2"), p("M4.5 20h15")],
  },
  refresh: {
    category: "actions",
    animation: "spin",
    keywords: ["reload", "sync", "retry", "redo"],
    elements: [p("M20 12a8 8 0 1 1-2.3-5.7"), p("M20.4 3.6v4.9h-4.9")],
  },
  share: {
    category: "actions",
    animation: "pulse",
    keywords: ["nodes", "distribute"],
    elements: [
      c(6, 12, 2.6),
      c(17.2, 5.6, 2.6),
      c(17.2, 18.4, 2.6),
      p("M8.3 10.8l6.6-3.9"),
      p("M8.3 13.2l6.6 3.9"),
    ],
  },
  filter: {
    category: "actions",
    keywords: ["funnel", "sort", "refine"],
    elements: [p("M4 5h16l-6.2 7.3v6.2l-3.6-2v-4.2L4 5z")],
  },
  bookmark: {
    category: "actions",
    animation: "bob-down",
    keywords: ["save", "ribbon", "marker"],
    elements: [p("M7 4h10v16.5l-5-4.2-5 4.2z")],
  },
  eye: {
    category: "actions",
    animation: "blink",
    keywords: ["view", "visible", "watch", "show"],
    elements: [
      p(
        "M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12z",
      ),
      c(12, 12, 3),
    ],
  },
  lock: {
    category: "actions",
    animation: "wiggle",
    keywords: ["secure", "private", "password"],
    elements: [
      r(5.5, 10.5, 13, 9.5, 2),
      p("M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"),
      dot(12, 15.3, 1.2),
    ],
  },
} as const satisfies Record<string, IconDefinition>;

export const PlusIcon = createIcon("plus", actionsDefinitions.plus);
export const MinusIcon = createIcon("minus", actionsDefinitions.minus);
export const XIcon = createIcon("x", actionsDefinitions.x);
export const CheckIcon = createIcon("check", actionsDefinitions.check);
export const SearchIcon = createIcon("search", actionsDefinitions.search);
export const SettingsIcon = createIcon("settings", actionsDefinitions.settings);
export const SlidersIcon = createIcon("sliders", actionsDefinitions.sliders);
export const EditIcon = createIcon("edit", actionsDefinitions.edit);
export const TrashIcon = createIcon("trash", actionsDefinitions.trash);
export const CopyIcon = createIcon("copy", actionsDefinitions.copy);
export const DownloadIcon = createIcon("download", actionsDefinitions.download);
export const UploadIcon = createIcon("upload", actionsDefinitions.upload);
export const RefreshIcon = createIcon("refresh", actionsDefinitions.refresh);
export const ShareIcon = createIcon("share", actionsDefinitions.share);
export const FilterIcon = createIcon("filter", actionsDefinitions.filter);
export const BookmarkIcon = createIcon("bookmark", actionsDefinitions.bookmark);
export const EyeIcon = createIcon("eye", actionsDefinitions.eye);
export const LockIcon = createIcon("lock", actionsDefinitions.lock);
