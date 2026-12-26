"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";
import { ButtonCheckIcon, ButtonSpinner } from "./button";
import { cn } from "./lib/cn";
import { Meter } from "./meter";

export type StepStatus = "pending" | "active" | "done" | "error";

export interface AgentStep {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  status: StepStatus;
  /** Expandable detail (tool output, logs…). Active/error start open. */
  detail?: ReactNode;
}

export interface StepListProps {
  steps: AgentStep[];
  /** Show "x of y done" plus a progress bar above the list. Default true. */
  showProgress?: boolean;
  "aria-label"?: string;
  className?: string;
}

const statusText: Record<StepStatus, string> = {
  pending: "pending",
  active: "in progress",
  done: "completed",
  error: "failed",
};

const markerTone: Record<StepStatus, string> = {
  pending:
    "bg-[var(--pixoui-surface)] text-[var(--pixoui-text-muted)] shadow-[inset_0_0_0_1px_var(--pixoui-border-strong)]",
  active:
    "bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-accent)]",
  done: "bg-[var(--pixoui-success-subtle)] text-[var(--pixoui-success-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-success)]",
  error:
    "bg-[var(--pixoui-danger-subtle)] text-[var(--pixoui-danger-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-danger)]",
};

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
 * Ordered agent plan/run steps with a connector line, per-step status
 * markers and expandable detail. The active step carries
 * aria-current="step".
 */
export function StepList({
  steps,
  showProgress = true,
  "aria-label": ariaLabel,
  className,
}: StepListProps) {
  const baseId = useId().replace(/:/g, "");
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        steps
          .filter(
            (step) =>
              step.detail !== undefined &&
              (step.status === "active" || step.status === "error"),
          )
          .map((step) => step.id),
      ),
  );
  const doneCount = steps.filter((step) => step.status === "done").length;

  const toggle = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div
      data-slot="step-list"
      className={cn(
        "flex w-full flex-col gap-3 font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
        className,
      )}
    >
      {showProgress && steps.length > 0 ? (
        <div data-slot="step-list-progress" className="flex flex-col gap-1.5">
          <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]">
            {doneCount} of {steps.length} done
          </p>
          <Meter
            value={doneCount}
            max={steps.length}
            size="sm"
            showValue={false}
            aria-label="Step progress"
          />
        </div>
      ) : null}
      <ol aria-label={ariaLabel} className="flex flex-col">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const hasDetail = step.detail !== undefined;
          const isExpanded = hasDetail && expanded.has(step.id);
          const detailId = `pixoui-step-${baseId}-${step.id}`;
          const title = (
            <>
              <span
                className={cn(
                  "min-w-0 flex-1 text-left text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
                  step.status === "pending"
                    ? "text-[var(--pixoui-text-muted)]"
                    : "font-[var(--pixoui-weight-medium)]",
                )}
              >
                {step.title}
                <span className="sr-only"> ({statusText[step.status]})</span>
              </span>
              {hasDetail ? (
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
              data-slot="step-list-item"
              data-status={step.status}
              aria-current={step.status === "active" ? "step" : undefined}
              className="relative flex gap-3 pb-4 last:pb-0"
            >
              {!isLast ? (
                <span
                  data-slot="step-list-connector"
                  aria-hidden="true"
                  className={cn(
                    "absolute top-7 bottom-0 left-[11px] w-px",
                    step.status === "done"
                      ? "bg-[var(--pixoui-success)]"
                      : "bg-[var(--pixoui-border)]",
                  )}
                />
              ) : null}
              <span
                data-slot="step-list-marker"
                aria-hidden="true"
                className={cn(
                  "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full text-[length:var(--pixoui-text-caption)] tabular-nums [&_svg]:size-3.5",
                  markerTone[step.status],
                )}
              >
                {step.status === "done" ? (
                  <ButtonCheckIcon />
                ) : step.status === "error" ? (
                  <CrossIcon />
                ) : step.status === "active" ? (
                  <ButtonSpinner />
                ) : (
                  index + 1
                )}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
                {hasDetail ? (
                  <button
                    type="button"
                    data-slot="step-list-toggle"
                    aria-expanded={isExpanded}
                    aria-controls={detailId}
                    onClick={() => toggle(step.id)}
                    className="flex w-full cursor-pointer items-center gap-2 rounded-[var(--pixoui-radius-control)] text-left focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
                  >
                    {title}
                  </button>
                ) : (
                  <div className="flex items-center gap-2">{title}</div>
                )}
                {step.description ? (
                  <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]">
                    {step.description}
                  </p>
                ) : null}
                {hasDetail && isExpanded ? (
                  <div
                    id={detailId}
                    data-slot="step-list-detail"
                    className="mt-1.5 rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-surface-soft)] px-3.5 py-2.5 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)] shadow-[inset_0_0_0_1px_var(--pixoui-border-subtle)]"
                  >
                    {step.detail}
                  </div>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
