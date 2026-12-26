"use client";

import type { ReactNode } from "react";
import { useEffect, useId, useState } from "react";
import { formatElapsed } from "./agent-status";
import { Badge, type BadgeTone } from "./badge";
import { Button } from "./button";
import { cn } from "./lib/cn";
import { Meter } from "./meter";
import { StatusDot, type StatusTone } from "./status-dot";

export type BackgroundRunStatus =
  "queued" | "running" | "paused" | "done" | "error" | "cancelled";

export interface BackgroundRun {
  id: string;
  title: ReactNode;
  /** Secondary line, e.g. the agent or workspace running it. */
  description?: ReactNode;
  status: BackgroundRunStatus;
  /** Overrides the default status wording (Queued / Running / …). */
  statusLabel?: ReactNode;
  /**
   * When the run started (epoch ms or Date). While running, the elapsed
   * clock ticks every second; one shared interval drives the whole list
   * and is cleaned up when nothing is running or on unmount.
   */
  startedAt?: number | Date;
  /** Static elapsed seconds. Ignored when `startedAt` is given. */
  elapsedSeconds?: number;
  /** Completion 0–100. Renders a progress meter when present. */
  progress?: number;
}

export interface BackgroundRunsProps {
  runs: BackgroundRun[];
  /** Heading above the list. Defaults to "Background runs". Pass null to hide. */
  title?: ReactNode;
  /** Cancel action, shown only for queued/running/paused runs. */
  onCancel?: (run: BackgroundRun) => void;
  /** Open action, shown for every run when provided. */
  onOpen?: (run: BackgroundRun) => void;
  cancelLabel?: ReactNode;
  openLabel?: ReactNode;
  /** Announce a polite summary ("2 running, 1 queued") on change. Default true. */
  announceSummary?: boolean;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  "aria-label"?: string;
  className?: string;
}

const statusMeta: Record<
  BackgroundRunStatus,
  { tone: StatusTone; badgeTone: BadgeTone; label: string }
> = {
  queued: { tone: "neutral", badgeTone: "neutral", label: "Queued" },
  running: { tone: "accent", badgeTone: "accent", label: "Running" },
  paused: { tone: "warning", badgeTone: "warning", label: "Paused" },
  done: { tone: "success", badgeTone: "success", label: "Done" },
  error: { tone: "danger", badgeTone: "danger", label: "Error" },
  cancelled: { tone: "neutral", badgeTone: "neutral", label: "Cancelled" },
};

const cancellable: ReadonlySet<BackgroundRunStatus> = new Set([
  "queued",
  "running",
  "paused",
]);

/** Original layered-stack glyph (own drawing, currentColor). */
function StackGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="m12 3.5 8.5 4.25L12 12 3.5 7.75Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="m4.75 12.25 7.25 3.6 7.25-3.6M4.75 16.5l7.25 3.6 7.25-3.6"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function runElapsedSeconds(
  run: BackgroundRun,
  now: number,
): number | undefined {
  if (run.startedAt !== undefined) {
    const startedMs =
      run.startedAt instanceof Date ? run.startedAt.getTime() : run.startedAt;
    return (now - startedMs) / 1000;
  }
  return run.elapsedSeconds;
}

function summaryText(runs: BackgroundRun[]): string {
  if (runs.length === 0) return "No runs yet";
  const counts = new Map<BackgroundRunStatus, number>();
  for (const run of runs)
    counts.set(run.status, (counts.get(run.status) ?? 0) + 1);
  const order: BackgroundRunStatus[] = [
    "running",
    "queued",
    "paused",
    "error",
    "done",
    "cancelled",
  ];
  return order
    .filter((status) => counts.has(status))
    .map(
      (status) =>
        `${counts.get(status)} ${statusMeta[status].label.toLowerCase()}`,
    )
    .join(", ");
}

/**
 * List of agent runs working in the background: status badge and dot,
 * ticking elapsed clock while running, optional progress meter, and
 * per-run open/cancel actions. Cancel only appears while a run can
 * still be stopped (queued, running, paused).
 */
export function BackgroundRuns({
  runs,
  title = "Background runs",
  onCancel,
  onOpen,
  cancelLabel = "Cancel",
  openLabel = "Open",
  announceSummary = true,
  emptyTitle = "No background runs",
  emptyDescription = "Runs you send to the background will show up here.",
  "aria-label": ariaLabel,
  className,
}: BackgroundRunsProps) {
  const titleId = `pixoui-background-runs-${useId().replace(/:/g, "")}`;
  const [now, setNow] = useState(() => Date.now());
  const anyTicking = runs.some(
    (run) => run.status === "running" && run.startedAt !== undefined,
  );

  useEffect(() => {
    if (!anyTicking) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [anyTicking]);

  return (
    // biome-ignore lint/a11y/useSemanticElements: labelled runs panel, not a form fieldset
    <div
      role="group"
      data-slot="background-runs"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel || title == null ? undefined : titleId}
      className={cn(
        "w-full font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
        "rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)]",
        "shadow-[var(--pixoui-shadow-resting),inset_0_0_0_1px_var(--pixoui-border)]",
        className,
      )}
    >
      {title != null || announceSummary ? (
        <div className="flex items-baseline justify-between gap-3 px-[var(--pixoui-card-padding)] pt-[var(--pixoui-card-padding)]">
          {title != null ? (
            <p
              id={titleId}
              data-slot="background-runs-title"
              className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
            >
              {title}
            </p>
          ) : (
            <span />
          )}
          {announceSummary ? (
            <p
              data-slot="background-runs-summary"
              role="status"
              className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]"
            >
              {summaryText(runs)}
            </p>
          ) : null}
        </div>
      ) : null}

      {runs.length === 0 ? (
        <div
          data-slot="background-runs-empty"
          className="flex flex-col items-center gap-1.5 px-[var(--pixoui-card-padding)] py-8 text-center"
        >
          <span
            aria-hidden="true"
            className="mb-1 flex size-10 items-center justify-center rounded-full bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-muted)] [&_svg]:size-5"
          >
            <StackGlyph />
          </span>
          <p className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]">
            {emptyTitle}
          </p>
          {emptyDescription ? (
            <p className="max-w-64 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]">
              {emptyDescription}
            </p>
          ) : null}
        </div>
      ) : (
        <ul
          data-slot="background-runs-list"
          className="flex flex-col px-2 py-2"
        >
          {runs.map((run) => {
            const meta = statusMeta[run.status];
            const elapsed = runElapsedSeconds(run, now);
            const showCancel =
              onCancel !== undefined && cancellable.has(run.status);
            return (
              <li
                key={run.id}
                data-slot="background-run"
                data-status={run.status}
                className="flex flex-col gap-2 rounded-[var(--pixoui-radius-row)] px-2.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <StatusDot
                    tone={meta.tone}
                    pulse={run.status === "running"}
                  />
                  <span className="min-w-0 flex-1">
                    <span
                      data-slot="background-run-title"
                      className="block truncate text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
                    >
                      {run.title}
                    </span>
                    {run.description ? (
                      <span className="block truncate text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]">
                        {run.description}
                      </span>
                    ) : null}
                  </span>
                  {elapsed !== undefined ? (
                    <span
                      data-slot="background-run-elapsed"
                      aria-hidden="true"
                      className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
                    >
                      {formatElapsed(elapsed)}
                    </span>
                  ) : null}
                  <Badge tone={meta.badgeTone} size="sm">
                    {run.statusLabel ?? meta.label}
                  </Badge>
                  {onOpen ? (
                    <Button
                      variant="ghost"
                      size="xs"
                      data-slot="background-run-open"
                      aria-label={
                        typeof run.title === "string"
                          ? `Open ${run.title}`
                          : undefined
                      }
                      onClick={() => onOpen(run)}
                    >
                      {openLabel}
                    </Button>
                  ) : null}
                  {showCancel ? (
                    <Button
                      variant="ghost"
                      size="xs"
                      data-slot="background-run-cancel"
                      aria-label={
                        typeof run.title === "string"
                          ? `Cancel ${run.title}`
                          : undefined
                      }
                      className="text-[var(--pixoui-danger-strong)] hover:bg-[var(--pixoui-danger-subtle)] hover:text-[var(--pixoui-danger-strong)]"
                      onClick={() => onCancel(run)}
                    >
                      {cancelLabel}
                    </Button>
                  ) : null}
                </div>
                {run.progress !== undefined ? (
                  <Meter
                    value={run.progress}
                    size="sm"
                    tone={
                      run.status === "error"
                        ? "danger"
                        : run.status === "done"
                          ? "success"
                          : "accent"
                    }
                    showValue={false}
                    aria-label={
                      typeof run.title === "string"
                        ? `${run.title} progress`
                        : "Run progress"
                    }
                    className="ps-[1.125rem]"
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
