"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";
import { Badge } from "./badge";
import { Button, ButtonSpinner } from "./button";
import { cn } from "./lib/cn";
import { formatUsageValue } from "./usage-meter";

export type ContextCompactionStatus = "running" | "done" | "error";

export interface ContextCompactionProps {
  status?: ContextCompactionStatus;
  /** Tokens before compaction. */
  beforeTokens: number;
  /** Tokens after compaction. Omit while running. */
  afterTokens?: number;
  /** Unit noun shown after the amounts. Default "tokens". */
  unit?: string;
  /** Header title override. Defaults per status. */
  title?: ReactNode;
  /** The compacted summary, behind an expand/collapse toggle. */
  summary?: ReactNode;
  summaryLabel?: ReactNode;
  /** Extra detail shown with the summary when expanded. */
  children?: ReactNode;
  /** Controlled summary open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** When it happened. A Date is formatted as a local time. */
  timestamp?: ReactNode | Date;
  dateTime?: string;
  /** How long compaction took, in ms. */
  durationMs?: number;
  /** Error text shown when status is "error". */
  error?: ReactNode;
  /** Retry action shown when status is "error". */
  onRetry?: () => void;
  retryLabel?: ReactNode;
  className?: string;
}

const statusMeta: Record<
  ContextCompactionStatus,
  { title: string; badgeTone: "accent" | "success" | "danger"; badge: string }
> = {
  running: {
    title: "Compacting context",
    badgeTone: "accent",
    badge: "Running",
  },
  done: { title: "Context compacted", badgeTone: "success", badge: "Done" },
  error: { title: "Compaction failed", badgeTone: "danger", badge: "Failed" },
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

/** Original compress glyph (own drawing, currentColor): lines folding inward. */
function CompressIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M4 5h16M6.5 9.5h11M9 14h6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="m8.5 18 3.5 3 3.5-3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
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
        d="m6 9.5 6 6 6-6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Context-compaction notice for a transcript: running/done/error
 * status, before → after token counts with the saved percentage, and
 * the resulting summary behind an expand/collapse toggle.
 */
export function ContextCompaction({
  status = "done",
  beforeTokens,
  afterTokens,
  unit = "tokens",
  title,
  summary,
  summaryLabel = "Summary",
  children,
  open,
  defaultOpen = false,
  onOpenChange,
  timestamp,
  dateTime,
  durationMs,
  error,
  onRetry,
  retryLabel = "Retry",
  className,
}: ContextCompactionProps) {
  const baseId = useId().replace(/:/g, "");
  const titleId = `pixoui-compaction-title-${baseId}`;
  const summaryId = `pixoui-compaction-summary-${baseId}`;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;

  const meta = statusMeta[status];
  const expandable = summary !== undefined || children !== undefined;
  const savedTokens =
    afterTokens !== undefined ? beforeTokens - afterTokens : undefined;
  const savedPercent =
    savedTokens !== undefined && beforeTokens > 0
      ? Math.round((savedTokens / beforeTokens) * 100)
      : undefined;

  const timestampNode =
    timestamp instanceof Date
      ? timestamp.toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        })
      : timestamp;
  const timestampValue =
    dateTime ??
    (timestamp instanceof Date ? timestamp.toISOString() : undefined);

  const toggle = () => {
    const next = !isOpen;
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: labelled compaction notice, not a form fieldset
    <div
      role="group"
      data-slot="context-compaction"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "running" || undefined}
      className={cn(
        "flex w-full flex-col gap-2.5 rounded-[var(--pixoui-radius-panel)] p-[var(--pixoui-card-padding)]",
        "font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
        status === "error"
          ? "bg-[var(--pixoui-danger-subtle)] shadow-[inset_0_0_0_1px_var(--pixoui-danger)]"
          : "border border-dashed border-[var(--pixoui-border-strong)] bg-[var(--pixoui-surface-soft)]",
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        <span
          data-slot="context-compaction-icon"
          aria-hidden="true"
          className={cn(
            "flex size-7 shrink-0 items-center justify-center rounded-full [&_svg]:size-4",
            status === "error"
              ? "bg-[var(--pixoui-surface)] text-[var(--pixoui-danger-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-danger)]"
              : status === "running"
                ? "bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-accent)]"
                : "bg-[var(--pixoui-success-subtle)] text-[var(--pixoui-success-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-success)]",
          )}
        >
          {status === "running" ? <ButtonSpinner /> : <CompressIcon />}
        </span>
        <span
          id={titleId}
          data-slot="context-compaction-title"
          className="min-w-0 truncate text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
        >
          {title ?? meta.title}
        </span>
        <Badge tone={meta.badgeTone} size="sm" dot={status === "running"}>
          {meta.badge}
        </Badge>
        <span className="flex-1" />
        {timestampNode != null ? (
          <time
            data-slot="context-compaction-timestamp"
            dateTime={timestampValue}
            className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
          >
            {timestampNode}
          </time>
        ) : null}
      </div>

      <p
        data-slot="context-compaction-counts"
        className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] tabular-nums text-[var(--pixoui-text-secondary)]"
      >
        <span>
          {formatUsageValue(beforeTokens)}
          {afterTokens !== undefined
            ? ` → ${formatUsageValue(afterTokens)}`
            : ""}{" "}
          {unit}
        </span>
        {savedPercent !== undefined && savedTokens !== undefined ? (
          <span
            data-slot="context-compaction-saved"
            className={cn(
              "font-[var(--pixoui-weight-medium)]",
              savedPercent >= 0
                ? "text-[var(--pixoui-success-strong)]"
                : "text-[var(--pixoui-warning-strong)]",
            )}
          >
            {savedPercent >= 0
              ? `saved ${savedPercent}% (${formatUsageValue(savedTokens)})`
              : `grew by ${Math.abs(savedPercent)}% (${formatUsageValue(Math.abs(savedTokens))})`}
          </span>
        ) : null}
        {durationMs != null ? (
          <span className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]">
            in {formatDurationMs(durationMs)}
          </span>
        ) : null}
      </p>

      {status === "running" ? (
        <div
          data-slot="context-compaction-progress"
          role="status"
          aria-label="Compaction in progress"
          className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--pixoui-fill-soft)]"
        >
          <span
            aria-hidden="true"
            className="block h-full w-2/5 animate-pulse rounded-full bg-[var(--pixoui-accent)] motion-reduce:animate-none"
          />
        </div>
      ) : null}

      {status === "error" ? (
        <div className="flex flex-wrap items-center gap-2">
          <p
            data-slot="context-compaction-error"
            role="alert"
            className="min-w-0 flex-1 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-danger-strong)]"
          >
            {error ?? "The context could not be compacted."}
          </p>
          {onRetry ? (
            <Button
              variant="secondary"
              size="xs"
              onClick={onRetry}
              data-slot="context-compaction-retry"
            >
              {retryLabel}
            </Button>
          ) : null}
        </div>
      ) : null}

      {expandable ? (
        <>
          <button
            type="button"
            data-slot="context-compaction-toggle"
            aria-expanded={isOpen}
            aria-controls={summaryId}
            onClick={toggle}
            className="flex cursor-pointer items-center gap-1.5 self-start rounded-[var(--pixoui-radius-control)] px-1 py-0.5 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-accent-strong)] hover:bg-[var(--pixoui-fill-soft)] focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
          >
            {isOpen ? "Hide" : "Show"} {summaryLabel}
            <ChevronIcon
              className={cn(
                "size-3.5 shrink-0",
                "motion-safe:transition-transform motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
                isOpen && "rotate-180",
              )}
            />
          </button>
          {isOpen ? (
            <div
              id={summaryId}
              data-slot="context-compaction-summary"
              className="flex flex-col gap-2 rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-surface)] px-3.5 py-2.5 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] whitespace-pre-wrap text-[var(--pixoui-text-secondary)] shadow-[inset_0_0_0_1px_var(--pixoui-border-subtle)]"
            >
              {summary}
              {children}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
