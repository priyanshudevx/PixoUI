// status icons: original geometry on the 24px grid (see ../types.ts).
import { createIcon } from "../create-icon";
import type { IconDefinition } from "../types";
import { c, dot, p, pg } from "./shared";

export const statusDefinitions = {
  "check-circle": {
    category: "status",
    animation: "draw",
    keywords: ["success", "done", "complete", "approved"],
    elements: [c(12, 12, 8.5), p("M8.4 12.4l2.5 2.5 4.8-5.3")],
  },
  "x-circle": {
    category: "status",
    animation: "rotate",
    keywords: ["error", "failed", "close", "cancel"],
    elements: [c(12, 12, 8.5), p("M9.6 9.6l4.8 4.8"), p("M14.4 9.6l-4.8 4.8")],
  },
  "alert-triangle": {
    category: "status",
    animation: "wiggle",
    keywords: ["warning", "caution", "danger"],
    elements: [
      p("M12 4.6L20.8 19.6H3.2z"),
      p("M12 10v4.4"),
      dot(12, 17.1, 1.1),
    ],
  },
  info: {
    category: "status",
    animation: "pulse",
    keywords: ["information", "about", "help"],
    elements: [c(12, 12, 8.5), p("M12 11.2v5.3"), dot(12, 8, 1.2)],
  },
  "help-circle": {
    category: "status",
    animation: "pulse",
    keywords: ["question", "support", "faq"],
    elements: [
      c(12, 12, 8.5),
      p("M9.8 9.4A2.4 2.4 0 1 1 12 12.1v1.1"),
      dot(12, 16.7, 1.1),
    ],
  },
  loader: {
    category: "status",
    animation: "spin",
    keywords: ["loading", "spinner", "waiting", "progress"],
    elements: [p("M12 3.5a8.5 8.5 0 1 1-8.5 8.5")],
  },
  star: {
    category: "status",
    animation: "pulse",
    keywords: ["favorite", "rate", "bookmark"],
    elements: [
      pg(
        "12,3.6 14.1,9.2 20,9.5 15.4,13.2 16.9,19 12,15.9 7.1,19 8.6,13.2 4,9.5 9.9,9.2",
      ),
    ],
  },
  heart: {
    category: "status",
    animation: "pulse",
    keywords: ["like", "love", "favorite"],
    elements: [
      p(
        "M12 20.4S4.2 15.3 4.2 9.9A4.5 4.5 0 0 1 12 7.1a4.5 4.5 0 0 1 7.8 2.8c0 5.4-7.8 10.5-7.8 10.5z",
      ),
    ],
  },
  "thumbs-up": {
    category: "status",
    animation: "bob-up",
    keywords: ["like", "approve", "good"],
    elements: [
      p("M7.5 11.5V20H4.6v-8.5z"),
      p(
        "M7.5 12.2l4.1-7.3c1.8-.1 2.9 1.1 2.7 3l-.4 2.1h5a1.8 1.8 0 0 1 1.8 2.2l-1 6.2a2 2 0 0 1-2 1.6H7.5",
      ),
    ],
  },
  flag: {
    category: "status",
    animation: "swing",
    keywords: ["report", "marker", "milestone"],
    elements: [
      p("M5.6 21V4"),
      p("M5.6 5.2c3-1.9 6 1.6 9.6 0v6.8c-3.6 1.6-6.6-1.9-9.6 0"),
    ],
  },
  shield: {
    category: "status",
    animation: "pulse",
    keywords: ["security", "protect", "safe", "verified"],
    elements: [
      p("M12 3.6l7 2.5v5.8c0 4.5-3 7.3-7 8.6-4-1.3-7-4.1-7-8.6V6.1z"),
      p("M9.3 11.8l2 2 3.6-3.9"),
    ],
  },
  ban: {
    category: "status",
    keywords: ["blocked", "prohibited", "no", "entry"],
    elements: [c(12, 12, 8.5), p("M6.1 6.1l11.8 11.8")],
  },
} as const satisfies Record<string, IconDefinition>;

export const CheckCircleIcon = createIcon(
  "check-circle",
  statusDefinitions["check-circle"],
);
export const XCircleIcon = createIcon(
  "x-circle",
  statusDefinitions["x-circle"],
);
export const AlertTriangleIcon = createIcon(
  "alert-triangle",
  statusDefinitions["alert-triangle"],
);
export const InfoIcon = createIcon("info", statusDefinitions.info);
export const HelpCircleIcon = createIcon(
  "help-circle",
  statusDefinitions["help-circle"],
);
export const LoaderIcon = createIcon("loader", statusDefinitions.loader);
export const StarIcon = createIcon("star", statusDefinitions.star);
export const HeartIcon = createIcon("heart", statusDefinitions.heart);
export const ThumbsUpIcon = createIcon(
  "thumbs-up",
  statusDefinitions["thumbs-up"],
);
export const FlagIcon = createIcon("flag", statusDefinitions.flag);
export const ShieldIcon = createIcon("shield", statusDefinitions.shield);
export const BanIcon = createIcon("ban", statusDefinitions.ban);
