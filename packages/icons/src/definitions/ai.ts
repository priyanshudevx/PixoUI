// ai icons: original geometry on the 24px grid (see ../types.ts).
import { createIcon } from "../create-icon";
import type { IconDefinition } from "../types";
import { c, dot, p, r } from "./shared";

export const aiDefinitions = {
  spark: {
    category: "ai",
    animation: "pulse",
    keywords: ["ai", "magic", "shine", "star"],
    elements: [
      p("M12 3v3"),
      p("M12 18v3"),
      p("M3 12h3"),
      p("M18 12h3"),
      p("M5.6 5.6l2.1 2.1"),
      p("M16.3 16.3l2.1 2.1"),
      p("M18.4 5.6l-2.1 2.1"),
      p("M7.7 16.3l-2.1 2.1"),
      c(12, 12, 2.4),
    ],
  },
  sparkles: {
    category: "ai",
    animation: "pulse",
    keywords: ["ai", "magic", "generate", "shine"],
    elements: [
      p(
        "M10 4.2c.6 3.7 2.1 5.2 5.8 5.8-3.7.6-5.2 2.1-5.8 5.8-.6-3.7-2.1-5.2-5.8-5.8 3.7-.6 5.2-2.1 5.8-5.8z",
      ),
      p(
        "M18 13.8c.3 1.8 1 2.5 2.8 2.8-1.8.3-2.5 1-2.8 2.8-.3-1.8-1-2.5-2.8-2.8 1.8-.3 2.5-1 2.8-2.8z",
      ),
    ],
  },
  wand: {
    category: "ai",
    animation: "wiggle",
    keywords: ["magic", "ai", "generate", "edit"],
    elements: [
      p("M5 19L15.3 8.7"),
      p(
        "M17.6 3.6c.3 1.9 1.1 2.7 3 3-1.9.3-2.7 1.1-3 3-.3-1.9-1.1-2.7-3-3 1.9-.3 2.7-1.1 3-3z",
      ),
      dot(7, 5.4, 1),
      dot(4.2, 10.5, 1),
    ],
  },
  bot: {
    category: "ai",
    animation: "bob-up",
    keywords: ["agent", "robot", "assistant", "ai"],
    elements: [
      r(5, 8.8, 14, 10.4, 2.6),
      p("M12 8.8V5.6"),
      c(12, 4.3, 1.3),
      dot(9.5, 13.6, 1.2),
      dot(14.5, 13.6, 1.2),
      p("M9.9 16.6h4.2"),
      p("M5 12.8H3.6"),
      p("M20.4 12.8H19"),
    ],
  },
  cpu: {
    category: "ai",
    animation: "pulse",
    keywords: ["chip", "processor", "compute", "model"],
    elements: [
      r(7, 7, 10, 10, 1.6),
      r(10.3, 10.3, 3.4, 3.4, 0.8),
      p("M9.6 7V4.2"),
      p("M14.4 7V4.2"),
      p("M9.6 19.8V17"),
      p("M14.4 19.8V17"),
      p("M7 9.6H4.2"),
      p("M7 14.4H4.2"),
      p("M19.8 9.6H17"),
      p("M19.8 14.4H17"),
    ],
  },
  network: {
    category: "ai",
    animation: "pulse",
    keywords: ["nodes", "graph", "connect", "agent"],
    elements: [
      c(12, 5.6, 2.4),
      c(5.6, 18, 2.4),
      c(18.4, 18, 2.4),
      p("M10.8 7.6L6.9 15.8"),
      p("M13.2 7.6l3.9 8.2"),
      p("M8 18h8"),
    ],
  },
  terminal: {
    category: "ai",
    animation: "slide-right",
    keywords: ["console", "command", "shell", "code"],
    elements: [
      r(3.5, 5, 17, 14, 2),
      p("M7 9.6l3 2.7-3 2.7"),
      p("M12.6 15.6h4.4"),
    ],
  },
  command: {
    category: "ai",
    animation: "rotate",
    keywords: ["shortcut", "meta", "key"],
    elements: [
      p(
        "M9 9V6.6A2.5 2.5 0 1 0 6.6 9H9v6H6.6A2.5 2.5 0 1 0 9 17.4V15h6v2.4a2.5 2.5 0 1 0 2.4-2.4H15V9h2.4A2.5 2.5 0 1 0 15 6.6V9z",
      ),
    ],
  },
  branch: {
    category: "ai",
    animation: "pulse",
    keywords: ["git", "workflow", "fork", "version"],
    elements: [
      c(6.6, 6, 2.4),
      c(6.6, 18, 2.4),
      c(17.4, 8, 2.4),
      p("M6.6 8.4v7.2"),
      p("M17.4 10.4v1a4 4 0 0 1-4 4H9.2"),
    ],
  },
  target: {
    category: "ai",
    animation: "pulse",
    keywords: ["goal", "aim", "focus", "objective"],
    elements: [c(12, 12, 8.5), c(12, 12, 5), dot(12, 12, 1.7)],
  },
  lightbulb: {
    category: "ai",
    animation: "pulse",
    keywords: ["idea", "insight", "tip"],
    elements: [
      p(
        "M12 3.6a6 6 0 0 1 3.5 10.7c-.7.6-1 1.3-1 2.2h-5c0-.9-.3-1.6-1-2.2A6 6 0 0 1 12 3.6z",
      ),
      p("M9.7 19.4h4.6"),
      p("M10.6 21.6h2.8"),
    ],
  },
  rocket: {
    category: "ai",
    animation: "bob-up",
    keywords: ["launch", "ship", "deploy", "start"],
    elements: [
      p(
        "M12 3.2c2.9 2 4.4 5.4 4.4 9.3L12 16.8l-4.4-4.3C7.6 8.6 9.1 5.2 12 3.2z",
      ),
      c(12, 9.4, 1.9),
      p("M7.7 12.8c-1.7.6-2.9 2.1-3.1 4.2l3-1.2"),
      p("M16.3 12.8c1.7.6 2.9 2.1 3.1 4.2l-3-1.2"),
      p("M10.1 19.3c.5 1 1.1 1.6 1.9 2 .8-.4 1.4-1 1.9-2"),
    ],
  },
} as const satisfies Record<string, IconDefinition>;

export const SparkIcon = createIcon("spark", aiDefinitions.spark);
export const SparklesIcon = createIcon("sparkles", aiDefinitions.sparkles);
export const WandIcon = createIcon("wand", aiDefinitions.wand);
export const BotIcon = createIcon("bot", aiDefinitions.bot);
export const CpuIcon = createIcon("cpu", aiDefinitions.cpu);
export const NetworkIcon = createIcon("network", aiDefinitions.network);
export const TerminalIcon = createIcon("terminal", aiDefinitions.terminal);
export const CommandIcon = createIcon("command", aiDefinitions.command);
export const BranchIcon = createIcon("branch", aiDefinitions.branch);
export const TargetIcon = createIcon("target", aiDefinitions.target);
export const LightbulbIcon = createIcon("lightbulb", aiDefinitions.lightbulb);
export const RocketIcon = createIcon("rocket", aiDefinitions.rocket);
