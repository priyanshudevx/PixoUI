"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";
import { Badge } from "./badge";
import { ButtonCheckIcon, ButtonSpinner } from "./button";
import { cn } from "./lib/cn";

export type ChainOfThoughtStatus = "pending" | "running" | "done" | "error";

export interface ChainOfThoughtToolStep {
  id?: string;
  /** Tool call label, e.g. "web_search · pricing". */
  label: ReactNode;
  status?: ChainOfThoughtStatus;
  /** Small print under the label (args summary, result note…). */
  detail?: ReactNode;
  durationMs?: number;
}

export interface ChainOfThoughtStep {
  id: string;
  title: ReactNode;
  /** Expandable detail under the title. Running/error steps start open. */
  detail?: ReactNode;
  status?: ChainOfThoughtStatus;
  durationMs?: number;
  /** Nested tool calls made during this step. */
  tools?: ChainOfThoughtToolStep[];
}

export interface ChainOfThoughtProps {
  steps: ChainOfThoughtStep[];
  /** Header title. Default "Thought process". */
  title?: ReactNode;
  /** Header summary override. Defaults to "x of y done" plus total time. */
  summary?: ReactNode;
  /** Whole-panel collapse. Default true. */
  collapsible?: boolean;
  /** Controlled whole-panel open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Controlled set of expanded step ids. */
  expandedStepIds?: string[];
  /**
   * Initially expanded steps. Defaults to running/error steps that
   * have detail or tool sub-steps.
   */
  defaultExpandedStepIds?: string[];
  onExpandedStepIdsChange?: (ids: string[]) => void;
  "aria-label"?: string;
  className?: string;
}

const statusText: Record<ChainOfThoughtStatus, string> = {
  pending: "pending",
  running: "in progress",
  done: "completed",
  error: "failed",
};

const statusBadge: Record<
  ChainOfThoughtStatus,
  { tone: "neutral" | "accent" | "success" | "danger"; label: string }
> = {
  pending: { tone: "neutral", label: "Pending" },
  running: { tone: "accent", label: "Running" },
  done: { tone: "success", label: "Done" },
  error: { tone: "danger", label: "Failed" },
};

const markerTone: Record<ChainOfThoughtStatus, string> = {
  pending:
    "bg-[var(--pixoui-surface)] text-[var(--pixoui-text-muted)] shadow-[inset_0_0_0_1px_var(--pixoui-border-strong)]",
  running:
    "bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-accent)]",
  done: "bg-[var(--pixoui-success-subtle)] text-[var(--pixoui-success-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-success)]",
  error:
    "bg-[var(--pixoui-danger-subtle)] text-[var(--pixoui-danger-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-danger)]",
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

/** Original cross glyph (own drawing, currentColor). */
function CrossIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="m6 6 12 12M18 6 6 18"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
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

function StatusMarker({
  status,
  index,
}: {
  status: ChainOfThoughtStatus;
  index: number;
}) {
  return (
    <span
      data-slot="chain-of-thought-marker"
      aria-hidden="true"
      className={cn(
        "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full text-[length:var(--pixoui-text-caption)] tabular-nums [&_svg]:size-3.5",
        markerTone[status],
      )}
    >
      {status === "done" ? (
        <ButtonCheckIcon />
      ) : status === "error" ? (
        <CrossIcon />
      ) : status === "running" ? (
        <ButtonSpinner />
      ) : (
        index + 1
      )}
    </span>
  );
}

function ToolStepRow({ tool }: { tool: ChainOfThoughtToolStep }) {
  const status = tool.status ?? "done";
  const badge = statusBadge[status];
  return (
    <li
      data-slot="chain-of-thought-tool"
      data-status={status}
      aria-current={status === "running" ? "step" : undefined}
      className="flex items-start gap-2 py-1"
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[var(--pixoui-radius-row)] bg-[var(--pixoui-fill-soft)] [&_svg]:size-3",
          status === "error"
            ? "text-[var(--pixoui-danger-strong)]"
            : status === "running"
              ? "text-[var(--pixoui-accent-strong)]"
              : "text-[var(--pixoui-text-secondary)]",
        )}
      >
        {status === "running" ? <ButtonSpinner /> : <WrenchIcon />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="min-w-0 truncate font-[family-name:var(--pixoui-font-mono)] font-[var(--pixoui-weight-mono)] text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-foreground)]">
          {tool.label}
          <span className="sr-only"> ({statusText[status]})</span>
        </span>
        {tool.detail != null ? (
          <span className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]">
            {tool.detail}
          </span>
        ) : null}
      </span>
      {tool.durationMs != null ? (
        <span className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]">
          {formatDurationMs(tool.durationMs)}
        </span>
      ) : null}
      <Badge tone={badge.tone} size="sm">
        {badge.label}
      </Badge>
    </li>
  );
}

/**
 * Reasoning timeline: ordered steps on a connector line with status
 * markers and durations, each expandable to its detail and nested
 * tool sub-steps. The whole panel collapses from its header; the
 * running step carries aria-current="step".
 */
export function ChainOfThought({
  steps,
  title = "Thought process",
  summary,
  collapsible = true,
  open,
  defaultOpen = true,
  onOpenChange,
  expandedStepIds,
  defaultExpandedStepIds,
  onExpandedStepIdsChange,
  "aria-label": ariaLabel,
  className,
}: ChainOfThoughtProps) {
  const baseId = useId().replace(/:/g, "");
  const headerId = `pixoui-chain-header-${baseId}`;
  const panelId = `pixoui-chain-panel-${baseId}`;
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = !collapsible || (open ?? internalOpen);

  const [internalExpanded, setInternalExpanded] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        defaultExpandedStepIds ??
          steps
            .filter(
              (step) =>
                (step.detail !== undefined ||
                  (step.tools !== undefined && step.tools.length > 0)) &&
                (step.status === "running" || step.status === "error"),
            )
            .map((step) => step.id),
      ),
  );
  const expanded =
    expandedStepIds !== undefined ? new Set(expandedStepIds) : internalExpanded;

  const togglePanel = () => {
    const next = !isOpen;
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const toggleStep = (id: string) => {
    const next = new Set(expanded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    if (expandedStepIds === undefined) setInternalExpanded(next);
    onExpandedStepIdsChange?.([...next]);
  };

  const doneCount = steps.filter((step) => step.status === "done").length;
  const totalDuration = steps.reduce(
    (sum, step) => sum + (step.durationMs ?? 0),
    0,
  );
  const hasDuration = steps.some((step) => step.durationMs != null);
  const resolvedSummary =
    summary ??
    (steps.length === 0
      ? "No steps yet"
      : `${doneCount} of ${steps.length} done${hasDuration ? ` · ${formatDurationMs(totalDuration)}` : ""}`);

  const headerContent = (
    <>
      <span
        data-slot="chain-of-thought-title"
        className="min-w-0 truncate text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
      >
        {title}
      </span>
      <span
        data-slot="chain-of-thought-summary"
        className="min-w-0 truncate text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
      >
        {resolvedSummary}
      </span>
      <span className="flex-1" />
      {collapsible ? (
        <ChevronIcon
          className={cn(
            "size-4 shrink-0 text-[var(--pixoui-text-muted)]",
            "motion-safe:transition-transform motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
            isOpen && "rotate-180",
          )}
        />
      ) : null}
    </>
  );

  const headerClassName =
    "flex w-full items-center gap-2 px-3.5 py-2.5 text-left";

  return (
    <div
      data-slot="chain-of-thought"
      data-open={isOpen || undefined}
      className={cn(
        "w-full overflow-hidden rounded-[var(--pixoui-radius-panel)]",
        "border border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-surface)]",
        "font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
        className,
      )}
    >
      {collapsible ? (
        <button
          type="button"
          id={headerId}
          data-slot="chain-of-thought-header"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={togglePanel}
          className={cn(
            headerClassName,
            "cursor-pointer hover:bg-[var(--pixoui-fill-soft)]",
            "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--pixoui-focus-ring)]",
          )}
        >
          {headerContent}
        </button>
      ) : (
        <div
          id={headerId}
          data-slot="chain-of-thought-header"
          className={headerClassName}
        >
          {headerContent}
        </div>
      )}
      {isOpen ? (
        // biome-ignore lint/a11y/useSemanticElements: labelled region for the collapsible timeline; <section> would need the same labelling
        <div
          id={panelId}
          data-slot="chain-of-thought-panel"
          role="region"
          aria-labelledby={headerId}
          className="border-t border-[var(--pixoui-border-subtle)] px-3.5 py-3"
        >
          {steps.length === 0 ? (
            <p className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-text-muted)]">
              No steps yet.
            </p>
          ) : (
            <ol
              aria-label={
                ariaLabel ??
                (typeof title === "string" ? `${title} steps` : undefined)
              }
              className="flex flex-col"
            >
              {steps.map((step, index) => {
                const status = step.status ?? "pending";
                const isLast = index === steps.length - 1;
                const hasTools =
                  step.tools !== undefined && step.tools.length > 0;
                const expandable = step.detail !== undefined || hasTools;
                const isExpanded = expandable && expanded.has(step.id);
                const detailId = `pixoui-chain-${baseId}-${step.id}`;
                const stepTitle = (
                  <>
                    <span
                      className={cn(
                        "min-w-0 flex-1 text-left text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
                        status === "pending"
                          ? "text-[var(--pixoui-text-muted)]"
                          : "font-[var(--pixoui-weight-medium)]",
                        status === "error" &&
                          "text-[var(--pixoui-danger-strong)]",
                      )}
                    >
                      {step.title}
                      <span className="sr-only"> ({statusText[status]})</span>
                    </span>
                    {step.durationMs != null ? (
                      <span
                        data-slot="chain-of-thought-duration"
                        className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
                      >
                        {formatDurationMs(step.durationMs)}
                      </span>
                    ) : null}
                    {expandable ? (
                      <ChevronIcon
                        className={cn(
                          "size-4 shrink-0 text-[var(--pixoui-text-muted)]",
                          "motion-safe:transition-transform motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
                          isExpanded && "rotate-180",
                        )}
                      />
                    ) : null}
                  </>
                );
                return (
                  <li
                    key={step.id}
                    data-slot="chain-of-thought-step"
                    data-status={status}
                    aria-current={status === "running" ? "step" : undefined}
                    className="relative flex gap-3 pb-4 last:pb-0"
                  >
                    {!isLast ? (
                      <span
                        data-slot="chain-of-thought-connector"
                        aria-hidden="true"
                        className={cn(
                          "absolute top-7 bottom-0 left-[11px] w-px",
                          status === "done"
                            ? "bg-[var(--pixoui-success)]"
                            : "bg-[var(--pixoui-border)]",
                        )}
                      />
                    ) : null}
                    <StatusMarker status={status} index={index} />
                    <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5">
                      {expandable ? (
                        <button
                          type="button"
                          data-slot="chain-of-thought-step-toggle"
                          aria-expanded={isExpanded}
                          aria-controls={detailId}
                          onClick={() => toggleStep(step.id)}
                          className="flex w-full cursor-pointer items-center gap-2 rounded-[var(--pixoui-radius-control)] text-left focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
                        >
                          {stepTitle}
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          {stepTitle}
                        </div>
                      )}
                      {expandable && isExpanded ? (
                        <div
                          id={detailId}
                          data-slot="chain-of-thought-step-detail"
                          className="flex flex-col gap-2"
                        >
                          {step.detail !== undefined ? (
                            <div className="rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-surface-soft)] px-3.5 py-2.5 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] whitespace-pre-wrap text-[var(--pixoui-text-secondary)] shadow-[inset_0_0_0_1px_var(--pixoui-border-subtle)]">
                              {step.detail}
                            </div>
                          ) : null}
                          {hasTools ? (
                            <ul
                              data-slot="chain-of-thought-tools"
                              aria-label="Tool calls"
                              className="ms-1 flex flex-col border-s border-[var(--pixoui-border)] ps-3"
                            >
                              {step.tools?.map((tool, toolIndex) => (
                                <ToolStepRow
                                  key={tool.id ?? toolIndex}
                                  tool={tool}
                                />
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      ) : null}
    </div>
  );
}
