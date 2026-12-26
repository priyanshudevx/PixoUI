"use client";

import { useId, useState } from "react";
import { Badge } from "./badge";
import { ButtonSpinner } from "./button";
import { CopyButton } from "./copy-button";
import { cn } from "./lib/cn";

export type TerminalTone =
  "default" | "muted" | "success" | "danger" | "warning" | "info" | "accent";

export interface TerminalLine {
  text: string;
  tone?: TerminalTone;
}

export interface AnsiSegment {
  text: string;
  tone: TerminalTone;
  bold?: boolean;
  dim?: boolean;
}

const ANSI_TONES: Record<number, TerminalTone> = {
  30: "muted",
  31: "danger",
  32: "success",
  33: "warning",
  34: "info",
  35: "accent",
  36: "info",
  37: "default",
  90: "muted",
  91: "danger",
  92: "success",
  93: "warning",
  94: "info",
  95: "accent",
  96: "info",
  97: "default",
};

/**
 * Safe ANSI SGR parser: turns escape sequences into plain text
 * segments tagged with a token tone. Only colour/bold/dim SGR codes
 * are honoured; every other escape sequence (cursor movement, OSC
 * hyperlinks/titles, …) is stripped. The result is rendered as text
 * nodes, never as HTML, so arbitrary command output stays inert.
 */
export function parseAnsi(text: string): AnsiSegment[] {
  const segments: AnsiSegment[] = [];
  let tone: TerminalTone = "default";
  let bold = false;
  let dim = false;
  let buffer = "";

  const flush = () => {
    if (buffer.length > 0) {
      segments.push({ text: buffer, tone, bold, dim });
      buffer = "";
    }
  };

  let index = 0;
  while (index < text.length) {
    const char = text[index];
    if (char !== "\u001b") {
      buffer += char;
      index += 1;
      continue;
    }
    const next = text[index + 1];
    if (next === "[") {
      // CSI sequence: parameters/intermediates until a final byte @–~.
      let end = index + 2;
      while (end < text.length) {
        const code = text.charCodeAt(end);
        end += 1;
        if (code >= 0x40 && code <= 0x7e) break;
      }
      const finalByte = text[end - 1];
      if (finalByte === "m") {
        flush();
        const params = text.slice(index + 2, end - 1);
        const codes =
          params === ""
            ? [0]
            : params.split(";").map((part) => Number.parseInt(part, 10) || 0);
        for (const code of codes) {
          if (code === 0) {
            tone = "default";
            bold = false;
            dim = false;
          } else if (code === 1) {
            bold = true;
            dim = false;
          } else if (code === 2) {
            dim = true;
            bold = false;
          } else if (code === 22) {
            bold = false;
            dim = false;
          } else if (code === 39) {
            tone = "default";
          } else if (ANSI_TONES[code]) {
            tone = ANSI_TONES[code];
          }
          // Background and extended (256/truecolor) codes are ignored:
          // tones come from the design tokens, not raw terminal colours.
        }
      }
      index = end;
      continue;
    }
    if (next === "]") {
      // OSC sequence: ends at BEL or ESC \.
      let end = index + 2;
      while (end < text.length) {
        if (text[end] === "\u0007") {
          end += 1;
          break;
        }
        if (text[end] === "\u001b" && text[end + 1] === "\\") {
          end += 2;
          break;
        }
        end += 1;
      }
      index = end;
      continue;
    }
    // Any other escape: drop ESC plus the following character.
    index += next === undefined ? 1 : 2;
  }
  flush();
  return segments;
}

/** Plain text with every ANSI escape sequence removed. */
export function stripAnsi(text: string): string {
  return parseAnsi(text)
    .map((segment) => segment.text)
    .join("");
}

const toneClass: Record<TerminalTone, string> = {
  default: "text-[var(--pixoui-foreground)]",
  muted: "text-[var(--pixoui-text-muted)]",
  success: "text-[var(--pixoui-success-strong)]",
  danger: "text-[var(--pixoui-danger-strong)]",
  warning: "text-[var(--pixoui-warning-strong)]",
  info: "text-[var(--pixoui-info-strong)]",
  accent: "text-[var(--pixoui-accent-strong)]",
};

function formatDurationMs(durationMs: number): string {
  if (durationMs < 1000) return `${Math.round(durationMs)}ms`;
  if (durationMs < 60_000) return `${(durationMs / 1000).toFixed(1)}s`;
  const minutes = Math.floor(durationMs / 60_000);
  const seconds = String(Math.floor((durationMs % 60_000) / 1000)).padStart(
    2,
    "0",
  );
  return `${minutes}m ${seconds}s`;
}

/** Original terminal glyph (own drawing, currentColor). */
function TerminalIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <rect
        x="3"
        y="4.5"
        width="18"
        height="15"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="m7 9.5 3 2.5-3 2.5M12.5 15h4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AnsiText({ text, tone }: { text: string; tone?: TerminalTone }) {
  const segments = parseAnsi(text);
  return (
    <>
      {segments.map((segment, index) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: segments are positional slices of one line
          key={index}
          data-ansi-tone={segment.tone}
          className={cn(
            toneClass[tone ?? segment.tone],
            segment.bold && "font-[var(--pixoui-weight-medium)]",
            segment.dim && "opacity-70",
          )}
        >
          {segment.text}
        </span>
      ))}
    </>
  );
}

export interface TerminalOutputProps {
  /** The command that ran, shown after the prompt. */
  command?: string;
  /**
   * Output as one string (split on newlines) or per-line objects with
   * an optional tone. ANSI colour codes inside the text are mapped to
   * token tones; other escape sequences are stripped.
   */
  output?: string | Array<string | TerminalLine>;
  /** Exit code: 0 reads as success, anything else as danger. */
  exitCode?: number;
  /** Still running: spinner plus a Running badge instead of an exit badge. */
  running?: boolean;
  /** Elapsed time in ms; formatted as 240ms / 1.2s / 1m 05s. */
  durationMs?: number;
  /** Working directory shown in the header. */
  cwd?: string;
  /** Header label. Defaults to "Terminal". */
  title?: string;
  /** Prompt glyph before the command. Defaults to "$". */
  prompt?: string;
  /** Lines shown before the "+N more lines" fold. Defaults to 12. */
  maxLines?: number;
  /** Start with long output fully expanded. Defaults to false. */
  defaultExpanded?: boolean;
  /** Show the copy button (command + plain output). Defaults to true. */
  copyable?: boolean;
  onCopy?: (text: string) => void;
  "aria-label"?: string;
  className?: string;
}

/**
 * One shell invocation: prompt + command, its output in mono token
 * colours (ANSI mapped to tones, never injected as HTML), an exit-code
 * badge, duration and a copy button. Long output folds behind a
 * "+N more lines" toggle.
 */
export function TerminalOutput({
  command,
  output,
  exitCode,
  running = false,
  durationMs,
  cwd,
  title = "Terminal",
  prompt = "$",
  maxLines = 12,
  defaultExpanded = false,
  copyable = true,
  onCopy,
  "aria-label": ariaLabel,
  className,
}: TerminalOutputProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const bodyId = `pixoui-terminal-${useId().replace(/:/g, "")}`;

  const lines: TerminalLine[] =
    output === undefined
      ? []
      : typeof output === "string"
        ? output
            .replace(/\n$/, "")
            .split("\n")
            .filter((line, _index, all) => !(all.length === 1 && line === ""))
            .map((text) => ({ text }))
        : output.map((line) =>
            typeof line === "string" ? { text: line } : line,
          );
  const truncated = !expanded && lines.length > maxLines;
  const visibleLines = truncated ? lines.slice(0, maxLines) : lines;

  const plainOutput = lines.map((line) => stripAnsi(line.text)).join("\n");
  const copyText = command
    ? `${prompt} ${stripAnsi(command)}${plainOutput ? `\n${plainOutput}` : ""}`
    : plainOutput;

  return (
    // biome-ignore lint/a11y/useSemanticElements: labelled terminal region, not a form fieldset
    <div
      role="group"
      data-slot="terminal-output"
      data-exit-code={exitCode}
      data-running={running || undefined}
      aria-label={ariaLabel ?? title}
      aria-busy={running || undefined}
      className={cn(
        "w-full overflow-hidden rounded-[var(--pixoui-radius-panel)]",
        "border border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-surface-soft)]",
        "font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
        className,
      )}
    >
      <div
        data-slot="terminal-output-header"
        className={cn(
          "flex items-center gap-2 border-b border-[var(--pixoui-border-subtle)] px-3 py-1.5",
          "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
        )}
      >
        <TerminalIcon className="size-[var(--pixoui-icon-sm)] shrink-0 text-[var(--pixoui-text-muted)]" />
        <span className="shrink-0 font-[var(--pixoui-weight-medium)]">
          {title}
        </span>
        {cwd ? (
          <span
            data-slot="terminal-output-cwd"
            className="min-w-0 truncate font-[family-name:var(--pixoui-font-mono)] font-[var(--pixoui-weight-mono)] text-[var(--pixoui-text-muted)]"
          >
            {cwd}
          </span>
        ) : null}
        <span className="flex-1" />
        {durationMs != null ? (
          <span
            data-slot="terminal-output-duration"
            className="shrink-0 tabular-nums text-[var(--pixoui-text-muted)]"
          >
            {formatDurationMs(durationMs)}
          </span>
        ) : null}
        {running ? (
          <Badge tone="accent" size="sm">
            <ButtonSpinner />
            Running
          </Badge>
        ) : exitCode != null ? (
          <span data-slot="terminal-output-exit">
            <Badge tone={exitCode === 0 ? "success" : "danger"} size="sm">
              Exit {exitCode}
            </Badge>
          </span>
        ) : null}
        {copyable ? (
          <CopyButton
            value={copyText}
            variant="ghost"
            size="xs"
            iconOnly
            onCopy={onCopy}
          />
        ) : null}
      </div>
      <div
        id={bodyId}
        data-slot="terminal-output-body"
        className={cn(
          "overflow-x-auto px-3 py-2.5",
          "font-[family-name:var(--pixoui-font-mono)] font-[var(--pixoui-weight-mono)]",
          "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
        )}
      >
        {command ? (
          <p data-slot="terminal-output-command" className="whitespace-pre">
            <span
              aria-hidden="true"
              className="text-[var(--pixoui-accent-strong)]"
            >
              {prompt}{" "}
            </span>
            <span className="sr-only">Command: </span>
            <span className="font-[var(--pixoui-weight-medium)]">
              <AnsiText text={command} />
            </span>
          </p>
        ) : null}
        {visibleLines.length > 0 ? (
          <pre data-slot="terminal-output-lines" className="whitespace-pre">
            {visibleLines.map((line, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: output lines are positional
              <div key={index} data-slot="terminal-output-line">
                <AnsiText text={line.text} tone={line.tone} />
                {line.text === "" ? " " : null}
              </div>
            ))}
          </pre>
        ) : !running ? (
          <p
            data-slot="terminal-output-empty"
            className="text-[var(--pixoui-text-faint)]"
          >
            (no output)
          </p>
        ) : null}
        {lines.length > maxLines ? (
          <button
            type="button"
            data-slot="terminal-output-fold"
            aria-expanded={expanded}
            aria-controls={bodyId}
            onClick={() => setExpanded((value) => !value)}
            className={cn(
              "mt-1.5 rounded-[var(--pixoui-radius-row)] px-1 py-0.5",
              "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] font-[var(--pixoui-weight-medium)]",
              "cursor-pointer text-[var(--pixoui-accent-strong)] hover:bg-[var(--pixoui-fill-soft)]",
              "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
            )}
          >
            {expanded ? "Show less" : `+${lines.length - maxLines} more lines`}
          </button>
        ) : null}
      </div>
    </div>
  );
}
