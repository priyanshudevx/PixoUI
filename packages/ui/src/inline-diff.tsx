"use client";

import { useId, useState } from "react";
import { cn } from "./lib/cn";

export type DiffLineType = "add" | "remove" | "context";

export interface DiffLine {
  type: DiffLineType;
  content: string;
  /** Line number in the old file. Derived sequentially when omitted. */
  oldLine?: number;
  /** Line number in the new file. Derived sequentially when omitted. */
  newLine?: number;
}

export interface ParsedDiff {
  filePath?: string;
  lines: DiffLine[];
}

/**
 * Minimal unified-diff parser: understands `---`/`+++` file headers
 * and `@@ -a,b +c,d @@` hunks, tracks old/new line numbers, and skips
 * git metadata and "\ No newline" markers. Anything unrecognised
 * inside a hunk is treated as context.
 */
export function parseUnifiedDiff(diff: string): ParsedDiff {
  const lines: DiffLine[] = [];
  let filePath: string | undefined;
  let oldLine = 1;
  let newLine = 1;
  let inHunk = false;

  for (const raw of diff.replace(/\n$/, "").split("\n")) {
    if (raw.startsWith("+++ ")) {
      const path = raw.slice(4).trim().replace(/^b\//, "");
      if (path !== "/dev/null") filePath = path;
      continue;
    }
    if (
      raw.startsWith("--- ") ||
      raw.startsWith("diff ") ||
      raw.startsWith("index ") ||
      raw.startsWith("new file") ||
      raw.startsWith("deleted file") ||
      raw.startsWith("similarity ") ||
      raw.startsWith("rename ")
    ) {
      continue;
    }
    const hunk = raw.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunk) {
      oldLine = Number.parseInt(hunk[1], 10);
      newLine = Number.parseInt(hunk[2], 10);
      inHunk = true;
      continue;
    }
    if (raw.startsWith("\\")) continue;
    if (!inHunk && raw === "") continue;
    const marker = raw[0];
    if (marker === "+") {
      lines.push({ type: "add", content: raw.slice(1), newLine });
      newLine += 1;
    } else if (marker === "-") {
      lines.push({ type: "remove", content: raw.slice(1), oldLine });
      oldLine += 1;
    } else {
      const content = marker === " " ? raw.slice(1) : raw;
      lines.push({ type: "context", content, oldLine, newLine });
      oldLine += 1;
      newLine += 1;
    }
  }
  return { filePath, lines };
}

interface ResolvedLine extends DiffLine {
  oldLine?: number;
  newLine?: number;
  key: number;
}

function resolveLines(lines: DiffLine[]): ResolvedLine[] {
  let oldCounter = 1;
  let newCounter = 1;
  return lines.map((line, key) => {
    if (line.type === "add") {
      const newLine = line.newLine ?? newCounter;
      newCounter = newLine + 1;
      return { ...line, oldLine: undefined, newLine, key };
    }
    if (line.type === "remove") {
      const oldLine = line.oldLine ?? oldCounter;
      oldCounter = oldLine + 1;
      return { ...line, oldLine, newLine: undefined, key };
    }
    const oldLine = line.oldLine ?? oldCounter;
    const newLine = line.newLine ?? newCounter;
    oldCounter = oldLine + 1;
    newCounter = newLine + 1;
    return { ...line, oldLine, newLine, key };
  });
}

/**
 * Word-level pairing: consecutive remove/add blocks of equal length
 * are paired line-by-line and tokenised (words + whitespace); tokens
 * outside the longest common subsequence are marked changed. Lines
 * that are very long skip highlighting rather than run a big LCS.
 */
function changedTokens(
  before: string,
  after: string,
): { before: boolean[]; after: boolean[] } | null {
  const tokenize = (text: string) => text.split(/(\s+)/).filter(Boolean);
  const a = tokenize(before);
  const b = tokenize(after);
  if (a.length === 0 || b.length === 0 || a.length > 160 || b.length > 160) {
    return null;
  }
  const lengths: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) {
      lengths[i][j] =
        a[i] === b[j]
          ? lengths[i + 1][j + 1] + 1
          : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
    }
  }
  const beforeChanged = new Array<boolean>(a.length).fill(true);
  const afterChanged = new Array<boolean>(b.length).fill(true);
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      beforeChanged[i] = false;
      afterChanged[j] = false;
      i += 1;
      j += 1;
    } else if (lengths[i + 1][j] >= lengths[i][j + 1]) {
      i += 1;
    } else {
      j += 1;
    }
  }
  return { before: beforeChanged, after: afterChanged };
}

type WordMarks = Map<number, { tokens: string[]; changed: boolean[] }>;

function computeWordMarks(lines: ResolvedLine[]): WordMarks {
  const marks: WordMarks = new Map();
  let index = 0;
  while (index < lines.length) {
    if (lines[index].type !== "remove") {
      index += 1;
      continue;
    }
    let removeEnd = index;
    while (removeEnd < lines.length && lines[removeEnd].type === "remove") {
      removeEnd += 1;
    }
    let addEnd = removeEnd;
    while (addEnd < lines.length && lines[addEnd].type === "add") {
      addEnd += 1;
    }
    const removes = lines.slice(index, removeEnd);
    const adds = lines.slice(removeEnd, addEnd);
    if (removes.length === adds.length && removes.length > 0) {
      removes.forEach((removed, offset) => {
        const added = adds[offset];
        const result = changedTokens(removed.content, added.content);
        if (!result) return;
        marks.set(removed.key, {
          tokens: removed.content.split(/(\s+)/).filter(Boolean),
          changed: result.before,
        });
        marks.set(added.key, {
          tokens: added.content.split(/(\s+)/).filter(Boolean),
          changed: result.after,
        });
      });
    }
    index = addEnd;
  }
  return marks;
}

/** Original file glyph (own drawing, currentColor). */
function FileIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M7 3.5h6L18 8v12a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5A1.5 1.5 0 0 1 7 3.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M13 3.5V8h5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const rowTone: Record<DiffLineType, string> = {
  add: "bg-[var(--pixoui-success-subtle)]",
  remove: "bg-[var(--pixoui-danger-subtle)]",
  context: "",
};

const signTone: Record<DiffLineType, string> = {
  add: "text-[var(--pixoui-success-strong)]",
  remove: "text-[var(--pixoui-danger-strong)]",
  context: "text-[var(--pixoui-text-faint)]",
};

const sign: Record<DiffLineType, string> = {
  add: "+",
  remove: "-",
  context: " ",
};

const srLabel: Record<DiffLineType, string> = {
  add: "Added line",
  remove: "Removed line",
  context: "Unchanged line",
};

export interface InlineDiffProps {
  /** Structured lines. Takes precedence over `diff` when both are given. */
  lines?: DiffLine[];
  /** Unified diff text, parsed with {@link parseUnifiedDiff}. */
  diff?: string;
  /** File path for the header. Falls back to the parsed `+++` path. */
  filePath?: string;
  /** Override the computed addition count in the header. */
  additions?: number;
  /** Override the computed deletion count in the header. */
  deletions?: number;
  /**
   * Context lines kept around each change; longer unchanged runs fold
   * behind a "Show N unchanged lines" row. Defaults to 3. Pass
   * Infinity to never fold.
   */
  contextLines?: number;
  /** Start with folded context expanded. Defaults to false. */
  defaultExpandContext?: boolean;
  /**
   * Highlight changed words inside paired remove/add lines of equal
   * block size. Defaults to false.
   */
  highlightWords?: boolean;
  /** Hide the file header row. Defaults to false. */
  hideHeader?: boolean;
  className?: string;
}

type DisplayRow =
  | { kind: "line"; line: ResolvedLine }
  | { kind: "fold"; id: string; hiddenCount: number; expanded: boolean };

/**
 * Inline unified diff: file header with +adds/-dels, old/new line
 * number gutters, add/remove rows in status tokens, foldable context
 * hunks and optional word-level highlighting. Feed it structured
 * `lines` or a raw unified `diff` string.
 */
export function InlineDiff({
  lines: linesProp,
  diff,
  filePath: filePathProp,
  additions: additionsProp,
  deletions: deletionsProp,
  contextLines = 3,
  defaultExpandContext = false,
  highlightWords = false,
  hideHeader = false,
  className,
}: InlineDiffProps) {
  const parsed = diff !== undefined ? parseUnifiedDiff(diff) : undefined;
  const rawLines = linesProp ?? parsed?.lines ?? [];
  const filePath = filePathProp ?? parsed?.filePath;
  const lines = resolveLines(rawLines);
  const additions =
    additionsProp ?? lines.filter((line) => line.type === "add").length;
  const deletions =
    deletionsProp ?? lines.filter((line) => line.type === "remove").length;
  const wordMarks = highlightWords ? computeWordMarks(lines) : null;

  const baseId = useId().replace(/:/g, "");
  const [expandedFolds, setExpandedFolds] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const rows: DisplayRow[] = [];
  let index = 0;
  while (index < lines.length) {
    if (lines[index].type !== "context") {
      rows.push({ kind: "line", line: lines[index] });
      index += 1;
      continue;
    }
    let end = index;
    while (end < lines.length && lines[end].type === "context") end += 1;
    const run = lines.slice(index, end);
    const foldId = `fold-${index}`;
    const expanded = expandedFolds.has(foldId);
    if (
      !defaultExpandContext &&
      Number.isFinite(contextLines) &&
      run.length > contextLines * 2 + 1
    ) {
      const hidden = run.slice(
        contextLines,
        contextLines === 0 ? undefined : -contextLines,
      );
      rows.push(
        ...run
          .slice(0, contextLines)
          .map((line): DisplayRow => ({ kind: "line", line })),
        { kind: "fold", id: foldId, hiddenCount: hidden.length, expanded },
        ...(expanded
          ? hidden.map((line): DisplayRow => ({ kind: "line", line }))
          : []),
        ...run
          .slice(run.length - contextLines)
          .map((line): DisplayRow => ({ kind: "line", line })),
      );
    } else {
      rows.push(...run.map((line): DisplayRow => ({ kind: "line", line })));
    }
    index = end;
  }

  const toggleFold = (id: string) => {
    setExpandedFolds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const gutterClass = cn(
    "shrink-0 px-2 text-right tabular-nums select-none",
    "text-[var(--pixoui-text-faint)]",
  );

  return (
    // biome-ignore lint/a11y/useSemanticElements: labelled diff region, not a form fieldset
    <div
      role="group"
      data-slot="inline-diff"
      aria-label={
        filePath
          ? `Diff for ${filePath}: ${additions} additions, ${deletions} deletions`
          : `Diff: ${additions} additions, ${deletions} deletions`
      }
      className={cn(
        "w-full overflow-hidden rounded-[var(--pixoui-radius-panel)]",
        "border border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-surface)]",
        "font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
        className,
      )}
    >
      {!hideHeader ? (
        <div
          data-slot="inline-diff-header"
          className={cn(
            "flex items-center gap-2 border-b border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-surface-soft)] px-3 py-1.5",
            "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
          )}
        >
          <FileIcon className="size-[var(--pixoui-icon-sm)] shrink-0 text-[var(--pixoui-text-muted)]" />
          <span
            data-slot="inline-diff-path"
            className="min-w-0 flex-1 truncate font-[family-name:var(--pixoui-font-mono)] font-[var(--pixoui-weight-mono)] font-[var(--pixoui-weight-medium)]"
          >
            {filePath ?? "Changes"}
          </span>
          <span
            data-slot="inline-diff-counts"
            className="flex shrink-0 items-center gap-2 tabular-nums"
          >
            <span className="font-[var(--pixoui-weight-medium)] text-[var(--pixoui-success-strong)]">
              <span className="sr-only">{additions} additions</span>
              <span aria-hidden="true">+{additions}</span>
            </span>
            <span className="font-[var(--pixoui-weight-medium)] text-[var(--pixoui-danger-strong)]">
              <span className="sr-only">{deletions} deletions</span>
              <span aria-hidden="true">-{deletions}</span>
            </span>
          </span>
        </div>
      ) : null}
      <div
        data-slot="inline-diff-body"
        className={cn(
          "overflow-x-auto py-1.5",
          "font-[family-name:var(--pixoui-font-mono)] font-[var(--pixoui-weight-mono)]",
          "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
        )}
      >
        {lines.length === 0 ? (
          <p
            data-slot="inline-diff-empty"
            className="px-3 py-1.5 font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-text-muted)]"
          >
            No changes
          </p>
        ) : (
          <div className="min-w-max">
            {rows.map((row) => {
              if (row.kind === "fold") {
                return (
                  <div
                    key={row.id}
                    data-slot="inline-diff-fold"
                    className="flex items-center bg-[var(--pixoui-surface-soft)]"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(gutterClass, "w-10")}
                    />
                    <span
                      aria-hidden="true"
                      className={cn(gutterClass, "w-10")}
                    />
                    <button
                      type="button"
                      id={`pixoui-diff-${baseId}-${row.id}`}
                      aria-expanded={row.expanded}
                      onClick={() => toggleFold(row.id)}
                      className={cn(
                        "cursor-pointer rounded-[var(--pixoui-radius-row)] px-2 py-1",
                        "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] font-[var(--pixoui-weight-medium)]",
                        "text-[var(--pixoui-accent-strong)] hover:bg-[var(--pixoui-fill-soft)]",
                        "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
                      )}
                    >
                      {row.expanded
                        ? `Hide ${row.hiddenCount} unchanged lines`
                        : `Show ${row.hiddenCount} unchanged lines`}
                    </button>
                  </div>
                );
              }
              const { line } = row;
              const marks = wordMarks?.get(line.key);
              return (
                <div
                  key={line.key}
                  data-slot="inline-diff-line"
                  data-type={line.type}
                  className={cn("flex items-baseline", rowTone[line.type])}
                >
                  <span
                    data-slot="inline-diff-old-line"
                    aria-hidden="true"
                    className={cn(gutterClass, "w-10")}
                  >
                    {line.oldLine ?? ""}
                  </span>
                  <span
                    data-slot="inline-diff-new-line"
                    aria-hidden="true"
                    className={cn(gutterClass, "w-10")}
                  >
                    {line.newLine ?? ""}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "w-5 shrink-0 text-center select-none",
                      signTone[line.type],
                    )}
                  >
                    {sign[line.type]}
                  </span>
                  <span className="sr-only">{srLabel[line.type]}: </span>
                  <code className="pr-3 whitespace-pre">
                    {marks
                      ? marks.tokens.map((token, tokenIndex) =>
                          marks.changed[tokenIndex] ? (
                            <span
                              // biome-ignore lint/suspicious/noArrayIndexKey: tokens are positional slices of one line
                              key={tokenIndex}
                              data-slot="inline-diff-word"
                              className={cn(
                                "rounded-[2px]",
                                line.type === "add"
                                  ? "bg-[color-mix(in_oklch,var(--pixoui-success)_32%,transparent)]"
                                  : "bg-[color-mix(in_oklch,var(--pixoui-danger)_32%,transparent)]",
                              )}
                            >
                              {token}
                            </span>
                          ) : (
                            // biome-ignore lint/suspicious/noArrayIndexKey: tokens are positional slices of one line
                            <span key={tokenIndex}>{token}</span>
                          ),
                        )
                      : line.content || " "}
                  </code>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
