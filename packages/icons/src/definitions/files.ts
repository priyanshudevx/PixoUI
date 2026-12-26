// files icons: original geometry on the 24px grid (see ../types.ts).
import { createIcon } from "../create-icon";
import type { IconDefinition } from "../types";
import { c, dot, e, p, r } from "./shared";

export const filesDefinitions = {
  file: {
    category: "files",
    animation: "scale",
    keywords: ["document", "page", "blank"],
    elements: [
      p("M6.5 3.5h7l4 4v12a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1z"),
      p("M13.5 3.5v4h4"),
    ],
  },
  "file-text": {
    category: "files",
    animation: "scale",
    keywords: ["document", "notes", "page"],
    elements: [
      p("M6.5 3.5h7l4 4v12a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1z"),
      p("M13.5 3.5v4h4"),
      p("M9.3 12.3h5.4"),
      p("M9.3 15.8h5.4"),
    ],
  },
  folder: {
    category: "files",
    animation: "scale",
    keywords: ["directory", "files"],
    elements: [
      p(
        "M3.5 18.3V7.2A1.7 1.7 0 0 1 5.2 5.5h4l2.3 3h7.3a1.7 1.7 0 0 1 1.7 1.7v8.1a1.7 1.7 0 0 1-1.7 1.7H5.2a1.7 1.7 0 0 1-1.7-1.7z",
      ),
    ],
  },
  "folder-open": {
    category: "files",
    animation: "scale",
    keywords: ["directory", "open", "browse"],
    elements: [
      p(
        "M4 9.5V6.7A1.7 1.7 0 0 1 5.7 5h3.5l2.3 3h7.3a1.7 1.7 0 0 1 1.7 1.7v1.3",
      ),
      p("M3.2 19.5l2.3-8h15.3l-2.3 8z"),
    ],
  },
  image: {
    category: "files",
    animation: "scale",
    keywords: ["picture", "photo", "gallery"],
    elements: [
      r(3.5, 5, 17, 14, 2),
      c(9, 10, 1.8),
      p("M5 18l4-4 3 3 3.5-3.5L20 18"),
    ],
  },
  archive: {
    category: "files",
    animation: "bob-down",
    keywords: ["box", "store", "stash"],
    elements: [
      r(3.5, 4.5, 17, 4, 1),
      p("M5.5 8.5V18a1.7 1.7 0 0 0 1.7 1.7h9.6A1.7 1.7 0 0 0 18.5 18V8.5"),
      p("M10 12.8h4"),
    ],
  },
  paperclip: {
    category: "files",
    animation: "wiggle",
    keywords: ["attach", "attachment"],
    elements: [
      p(
        "M19.8 12.4l-8 8a5 5 0 0 1-7.1-7.1l8.4-8.4a3.3 3.3 0 0 1 4.7 4.7l-8.2 8.2a1.7 1.7 0 0 1-2.4-2.4l7.4-7.4",
      ),
    ],
  },
  link: {
    category: "files",
    animation: "wiggle",
    keywords: ["url", "chain", "connect"],
    elements: [
      p(
        "M10.2 13.8a4.4 4.4 0 0 0 6.2 0l2.9-2.9a4.4 4.4 0 1 0-6.2-6.2l-1.4 1.4",
      ),
      p(
        "M13.8 10.2a4.4 4.4 0 0 0-6.2 0l-2.9 2.9a4.4 4.4 0 1 0 6.2 6.2l1.4-1.4",
      ),
    ],
  },
  code: {
    category: "files",
    animation: "pulse",
    keywords: ["developer", "brackets", "source"],
    elements: [p("M8.5 7L4 12l4.5 5"), p("M15.5 7L20 12l-4.5 5")],
  },
  database: {
    category: "files",
    animation: "pulse",
    keywords: ["storage", "data", "server"],
    elements: [
      e(12, 5.8, 7.5, 2.8),
      p("M4.5 5.8v12.4c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8V5.8"),
      p("M4.5 12c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8"),
    ],
  },
  save: {
    category: "files",
    animation: "bob-down",
    keywords: ["floppy", "disk", "store"],
    elements: [
      p("M5.5 3.5h9.8l4.2 4.2v11.8a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1z"),
      p("M8.5 3.5V9h6.8V3.5"),
      p("M8 14.5v6h8v-6"),
    ],
  },
  printer: {
    category: "files",
    animation: "bob-down",
    keywords: ["print", "paper"],
    elements: [
      p("M7 8V3.8h10V8"),
      r(4, 8, 16, 8, 2),
      p("M7 16v4.5h10V16"),
      dot(17, 11, 0.9),
    ],
  },
} as const satisfies Record<string, IconDefinition>;

export const FileIcon = createIcon("file", filesDefinitions.file);
export const FileTextIcon = createIcon(
  "file-text",
  filesDefinitions["file-text"],
);
export const FolderIcon = createIcon("folder", filesDefinitions.folder);
export const FolderOpenIcon = createIcon(
  "folder-open",
  filesDefinitions["folder-open"],
);
export const ImageIcon = createIcon("image", filesDefinitions.image);
export const ArchiveIcon = createIcon("archive", filesDefinitions.archive);
export const PaperclipIcon = createIcon(
  "paperclip",
  filesDefinitions.paperclip,
);
export const LinkIcon = createIcon("link", filesDefinitions.link);
export const CodeIcon = createIcon("code", filesDefinitions.code);
export const DatabaseIcon = createIcon("database", filesDefinitions.database);
export const SaveIcon = createIcon("save", filesDefinitions.save);
export const PrinterIcon = createIcon("printer", filesDefinitions.printer);
