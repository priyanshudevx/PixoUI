"use client";

import { CopyButton } from "./copy-button";
import { cn } from "./lib/cn";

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

export interface CodeBlockProps {
  /** Code as a plain string. Rendered as text, never as HTML. */
  code: string;
  /** Language label shown in the header, e.g. "tsx". */
  language?: string;
  /** Filename shown in the header; takes the leading spot over language. */
  filename?: string;
  /** Show a line-number gutter. Defaults to false. */
  lineNumbers?: boolean;
  /** Show the copy button in the header. Defaults to true. */
  copyable?: boolean;
  /** Wrap long lines instead of scrolling horizontally. Defaults to false. */
  wrap?: boolean;
  onCopy?: (code: string) => void;
  className?: string;
}

/**
 * Code block with a header (filename/language + copy), optional line
 * numbers and horizontal scrolling.
 *
 * Highlighting is deliberately plain: no syntax-highlighting library and
 * no HTML injection — the code is rendered as text in token colours
 * (foreground code, faint gutter, muted header). That keeps the block
 * safe for arbitrary model output and light in the bundle; the header,
 * line numbers and copy are the value here.
 */
export function CodeBlock({
  code,
  language,
  filename,
  lineNumbers = false,
  copyable = true,
  wrap = false,
  onCopy,
  className,
}: CodeBlockProps) {
  const lines = code.replace(/\n$/, "").split("\n");
  const showHeader = filename != null || language != null || copyable;
  return (
    <div
      data-slot="code-block"
      data-language={language}
      className={cn(
        "w-full overflow-hidden rounded-[var(--pixoui-radius-panel)]",
        "border border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-surface-soft)]",
        "font-[family-name:var(--pixoui-font-sans)]",
        className,
      )}
    >
      {showHeader ? (
        <div
          data-slot="code-block-header"
          className={cn(
            "flex items-center gap-2 border-b border-[var(--pixoui-border-subtle)] px-3 py-1.5",
            "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
          )}
        >
          {filename ? (
            <span
              data-slot="code-block-filename"
              className="inline-flex min-w-0 items-center gap-1.5 font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]"
            >
              <FileIcon className="size-[var(--pixoui-icon-sm)] shrink-0 text-[var(--pixoui-text-muted)]" />
              <span className="truncate">{filename}</span>
            </span>
          ) : null}
          {language ? (
            <span
              data-slot="code-block-language"
              className={cn(
                "shrink-0 text-[var(--pixoui-text-muted)]",
                filename &&
                  "font-[family-name:var(--pixoui-font-mono)] font-[var(--pixoui-weight-mono)]",
              )}
            >
              {language}
            </span>
          ) : null}
          <span className="flex-1" />
          {copyable ? (
            <CopyButton
              value={code}
              variant="ghost"
              size="xs"
              onCopy={onCopy}
            />
          ) : null}
        </div>
      ) : null}
      <div
        data-slot="code-block-body"
        className={cn("flex", !wrap && "overflow-x-auto")}
      >
        {lineNumbers ? (
          <div
            data-slot="code-block-gutter"
            aria-hidden="true"
            className={cn(
              "sticky left-0 shrink-0 bg-[var(--pixoui-surface-soft)] py-3 pr-2 pl-3 text-right select-none",
              "font-[family-name:var(--pixoui-font-mono)] font-[var(--pixoui-weight-mono)]",
              "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
              "tabular-nums text-[var(--pixoui-text-faint)]",
            )}
          >
            {lines.map((_, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: line numbers are positional by definition
              <div key={index}>{index + 1}</div>
            ))}
          </div>
        ) : null}
        <pre
          data-slot="code-block-pre"
          className={cn(
            "min-w-0 flex-1 px-3 py-3",
            "font-[family-name:var(--pixoui-font-mono)] font-[var(--pixoui-weight-mono)]",
            "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
            "text-[var(--pixoui-foreground)]",
            wrap ? "whitespace-pre-wrap break-words" : "whitespace-pre",
          )}
        >
          <code>{lines.join("\n")}</code>
        </pre>
      </div>
    </div>
  );
}
