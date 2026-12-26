"use client";

import { type ReactNode, useId, useState } from "react";
import { Badge } from "./badge";
import { ButtonSpinner } from "./button";
import { CopyButton } from "./copy-button";
import { cn } from "./lib/cn";

export type ToolCallStatus = "running" | "success" | "error";

const MASK = "••••••";
const SECRET_KEY_PATTERN =
  /(api[-_]?key|secret|token|password|passwd|credential|private[-_]?key|authorization|auth)/i;
/** Conservative shapes for key-looking string values. */
const SECRET_VALUE_PATTERN =
  /^(sk-[A-Za-z0-9_-]{8,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{8,})$/;

/**
 * Deep-copies a value with secrets masked: keys named in `secrets`,
 * keys that look sensitive (api_key, token, password, …) and string
 * values that look like keys/tokens. The mask is fixed-width so it
 * does not leak the secret's length. Masking applies to display and
 * to copying alike — the real value never reaches the clipboard.
 */
function maskSecrets(value: unknown, secrets: Set<string>): unknown {
  if (typeof value === "string") {
    return SECRET_VALUE_PATTERN.test(value.trim()) ? MASK : value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => maskSecrets(item, secrets));
  }
  if (value != null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      out[key] =
        secrets.has(key) || SECRET_KEY_PATTERN.test(key)
          ? MASK
          : maskSecrets(entry, secrets);
    }
    return out;
  }
  return value;
}

function formatValue(value: unknown, secrets: Set<string>): string {
  const masked = maskSecrets(value, secrets);
  if (typeof masked === "string") return masked;
  try {
    return JSON.stringify(masked, null, 2) ?? String(masked);
  } catch {
    return String(masked);
  }
}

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

/** Original chevron glyph (own drawing, currentColor). */
function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="m9 5 7 7-7 7"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Original wrench glyph (own drawing, currentColor). */
function WrenchIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M14.5 6.5a4 4 0 0 1 5.2-3.8l-2.9 2.9 1 2.4 2.4 1 2.9-2.9a4 4 0 0 1-5.3 5L8 21.2a2.1 2.1 0 0 1-3-3l9.5-11.7Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StatusGlyph({ status }: { status: ToolCallStatus }) {
  if (status === "running") {
    return (
      <ButtonSpinner className="size-[var(--pixoui-icon-sm)] shrink-0 text-[var(--pixoui-text-muted)]" />
    );
  }
  if (status === "error") {
    return (
      <svg
        data-slot="tool-call-glyph"
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="size-[var(--pixoui-icon-sm)] shrink-0 text-[var(--pixoui-danger)]"
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth="2"
          opacity="0.35"
        />
        <path
          d="m9 9 6 6M15 9l-6 6"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg
      data-slot="tool-call-glyph"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="size-[var(--pixoui-icon-sm)] shrink-0 text-[var(--pixoui-success)]"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2"
        opacity="0.35"
      />
      <path
        d="m8.5 12.5 2.5 2.5 4.5-5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const statusBadge: Record<
  ToolCallStatus,
  { tone: "accent" | "success" | "danger"; label: string }
> = {
  running: { tone: "accent", label: "Running" },
  success: { tone: "success", label: "Success" },
  error: { tone: "danger", label: "Error" },
};

function ValueSection({
  title,
  text,
  maxLines,
  tone = "neutral",
}: {
  title: string;
  text: string;
  maxLines: number;
  tone?: "neutral" | "danger";
}) {
  const [showAll, setShowAll] = useState(false);
  const lines = text.split("\n");
  const truncated = !showAll && lines.length > maxLines;
  const visible = truncated ? lines.slice(0, maxLines).join("\n") : text;
  return (
    <div data-slot="tool-call-section" className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] font-[var(--pixoui-weight-medium)]",
            tone === "danger"
              ? "text-[var(--pixoui-danger-strong)]"
              : "text-[var(--pixoui-text-muted)]",
          )}
        >
          {title}
        </span>
        <CopyButton value={text} variant="ghost" size="xs" iconOnly />
      </div>
      <pre
        data-slot="tool-call-value"
        className={cn(
          "overflow-x-auto rounded-[var(--pixoui-radius-row)] px-3 py-2.5",
          "font-[family-name:var(--pixoui-font-mono)] font-[var(--pixoui-weight-mono)]",
          "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
          "whitespace-pre-wrap break-words",
          tone === "danger"
            ? "bg-[var(--pixoui-danger-subtle)] text-[var(--pixoui-danger-strong)]"
            : "bg-[var(--pixoui-surface-soft)] text-[var(--pixoui-foreground)]",
        )}
      >
        {visible}
      </pre>
      {lines.length > maxLines ? (
        <button
          type="button"
          data-slot="tool-call-fold"
          aria-expanded={showAll}
          onClick={() => setShowAll((value) => !value)}
          className={cn(
            "self-start rounded-[var(--pixoui-radius-row)] px-1 py-0.5",
            "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] font-[var(--pixoui-weight-medium)]",
            "cursor-pointer text-[var(--pixoui-accent-strong)] hover:bg-[var(--pixoui-fill-soft)]",
            "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
          )}
        >
          {showAll ? "Show less" : `+${lines.length - maxLines} more lines`}
        </button>
      ) : null}
    </div>
  );
}

export interface ToolCallProps {
  /** Tool name, e.g. "web_search". */
  name: string;
  /** Optional function name, shown as a code tag next to the tool name. */
  functionName?: string;
  /**
   * Invocation state. When omitted it is derived: no result yet means
   * running, a result means success. Pass "error" with the failure in
   * `error` (or as the result) for the bad-tone presentation.
   */
  status?: ToolCallStatus;
  /** Elapsed time in ms; formatted as 240ms / 1.2s / 1m 05s. */
  durationMs?: number;
  /** Elapsed label override; wins over `durationMs`. */
  durationLabel?: ReactNode;
  /** Arguments object (or string). Shown as pretty JSON, secrets masked. */
  args?: unknown;
  /** Result value; omit while still running. Strings render as-is. */
  result?: unknown;
  /** Error message slot, shown in danger tone. */
  error?: ReactNode;
  /**
   * Argument/result keys whose values are secrets. They are masked in
   * display and in copies. Sensitive-looking keys (api_key, token,
   * password, …) and key-shaped values are masked automatically.
   */
  secrets?: string[];
  /** Logo tile content (e.g. a small img/svg). Defaults to a wrench glyph. */
  logo?: ReactNode;
  /** Lines shown per section before the "+N more lines" fold. Defaults to 12. */
  maxLines?: number;
  /** Controlled open state. */
  open?: boolean;
  /** Starts expanded by default; pass false to start folded in long chats. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/**
 * Collapsible row for a single tool/MCP invocation inside an answer:
 * logo tile, tool name, optional function code tag, status and duration,
 * expanding to arguments and result as JSON. Fills its container; long
 * values wrap, and long sections fold behind a "+N more lines" toggle.
 * Secrets are masked in display and copying (see `secrets`).
 */
export function ToolCall({
  name,
  functionName,
  status: statusProp,
  durationMs,
  durationLabel,
  args,
  result,
  error,
  secrets,
  logo,
  maxLines = 12,
  open,
  defaultOpen = true,
  onOpenChange,
  className,
}: ToolCallProps) {
  const status: ToolCallStatus =
    statusProp ??
    (error != null ? "error" : result !== undefined ? "success" : "running");
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const expanded = open ?? internalOpen;
  const detailId = useId().replace(/:/g, "");
  const headerId = `pixoui-tool-call-header-${detailId}`;

  const secretKeys = new Set(secrets ?? []);
  const argsText = args !== undefined ? formatValue(args, secretKeys) : null;
  const resultText =
    result !== undefined ? formatValue(result, secretKeys) : null;
  const errorText =
    typeof error === "string" ? formatValue(error, secretKeys) : null;
  const expandable = argsText != null || resultText != null || error != null;
  const badge = statusBadge[status];
  const duration =
    durationLabel ?? (durationMs != null ? formatDurationMs(durationMs) : null);

  const toggle = () => {
    const next = !expanded;
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const headerContent = (
    <>
      <span
        data-slot="tool-call-logo"
        aria-hidden="true"
        className={cn(
          "flex size-7 shrink-0 items-center justify-center overflow-hidden",
          "rounded-[var(--pixoui-radius-row)] bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-secondary)]",
          "[&_svg]:size-[var(--pixoui-icon-sm)] [&_img]:size-full [&_img]:object-cover",
        )}
      >
        {logo ?? <WrenchIcon />}
      </span>
      <span
        data-slot="tool-call-name"
        className="min-w-0 truncate font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]"
      >
        {name}
      </span>
      {functionName ? (
        <code
          data-slot="tool-call-function"
          className={cn(
            "shrink-0 rounded-[var(--pixoui-radius-row)] bg-[var(--pixoui-fill-soft)] px-1.5 py-0.5",
            "font-[family-name:var(--pixoui-font-mono)] font-[var(--pixoui-weight-mono)]",
            "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]",
          )}
        >
          {functionName}
        </code>
      ) : null}
      <span className="flex-1" />
      {duration != null ? (
        <span
          data-slot="tool-call-duration"
          className="shrink-0 tabular-nums text-[var(--pixoui-text-muted)]"
        >
          {duration}
        </span>
      ) : null}
      <StatusGlyph status={status} />
      <Badge tone={badge.tone} size="sm">
        {badge.label}
      </Badge>
      {expandable ? (
        <ChevronIcon
          className={cn(
            "size-[var(--pixoui-icon-sm)] shrink-0 text-[var(--pixoui-text-muted)]",
            "motion-safe:transition-transform motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
            expanded && "rotate-90",
          )}
        />
      ) : null}
    </>
  );

  const headerClassName = cn(
    "flex w-full items-center gap-2 px-3 py-2 text-left",
    "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
  );

  return (
    <div
      data-slot="tool-call"
      data-status={status}
      data-open={expanded || undefined}
      className={cn(
        "w-full overflow-hidden rounded-[var(--pixoui-radius-panel)]",
        "border border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-surface)]",
        className,
      )}
    >
      {expandable ? (
        <button
          type="button"
          id={headerId}
          data-slot="tool-call-header"
          aria-expanded={expanded}
          aria-controls={`pixoui-tool-call-detail-${detailId}`}
          onClick={toggle}
          className={cn(
            headerClassName,
            "cursor-pointer hover:bg-[var(--pixoui-fill-soft)]",
            "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--pixoui-focus-ring)]",
          )}
        >
          {headerContent}
        </button>
      ) : (
        <div data-slot="tool-call-header" className={headerClassName}>
          {headerContent}
        </div>
      )}
      {expandable ? (
        // biome-ignore lint/a11y/useSemanticElements: labelled region for the collapsible detail; <section> would need the same labelling
        <div
          id={`pixoui-tool-call-detail-${detailId}`}
          data-slot="tool-call-detail"
          role="region"
          aria-labelledby={headerId}
          aria-hidden={!expanded || undefined}
          inert={!expanded || undefined}
          className={cn(
            "grid",
            "motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-[var(--pixoui-ease-surface)]",
            expanded
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="flex flex-col gap-3 border-t border-[var(--pixoui-border-subtle)] px-3 py-3">
              {argsText != null ? (
                <ValueSection
                  title="Arguments"
                  text={argsText}
                  maxLines={maxLines}
                />
              ) : null}
              {resultText != null ? (
                <ValueSection
                  title="Result"
                  text={resultText}
                  maxLines={maxLines}
                />
              ) : null}
              {error != null ? (
                errorText != null ? (
                  <ValueSection
                    title="Error"
                    text={errorText}
                    maxLines={maxLines}
                    tone="danger"
                  />
                ) : (
                  <div
                    data-slot="tool-call-section"
                    className={cn(
                      "rounded-[var(--pixoui-radius-row)] bg-[var(--pixoui-danger-subtle)] px-3 py-2.5",
                      "text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-danger-strong)]",
                    )}
                  >
                    {error}
                  </div>
                )
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
