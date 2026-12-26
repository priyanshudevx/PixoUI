"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";
import { Badge } from "./badge";
import { Button, ButtonCheckIcon, ButtonSpinner } from "./button";
import { IconButton } from "./icon-button";
import { cn } from "./lib/cn";
import { Meter } from "./meter";

export type AgentPlanStepStatus =
  "pending" | "running" | "done" | "error" | "skipped";

export interface AgentPlanStep {
  id: string;
  title: ReactNode;
  /** Collapsible detail under the title. Running/error steps start open. */
  detail?: ReactNode;
  /** Defaults to "pending". */
  status?: AgentPlanStepStatus;
}

export interface AgentPlanProps {
  steps: AgentPlanStep[];
  /** Header label. Defaults to "Plan". */
  title?: ReactNode;
  description?: ReactNode;
  /**
   * Approval state. Omit for internal state (approving flips the card
   * to its approved receipt); pass it to control approval from the host.
   */
  approved?: boolean;
  defaultApproved?: boolean;
  onApprove?: () => void;
  approveLabel?: ReactNode;
  approvedLabel?: ReactNode;
  /** Per-step edit action; the pencil button only renders when given. */
  onEditStep?: (step: AgentPlanStep) => void;
  /**
   * Reorder action; up/down buttons only render when given. The host
   * owns the step order and re-renders with the moved step.
   */
  onMoveStep?: (step: AgentPlanStep, direction: "up" | "down") => void;
  /** Show the progress count and bar. Defaults to true. */
  showProgress?: boolean;
  "aria-label"?: string;
  className?: string;
}

const statusText: Record<AgentPlanStepStatus, string> = {
  pending: "pending",
  running: "in progress",
  done: "completed",
  error: "failed",
  skipped: "skipped",
};

const markerTone: Record<AgentPlanStepStatus, string> = {
  pending:
    "bg-[var(--pixoui-surface)] text-[var(--pixoui-text-muted)] shadow-[inset_0_0_0_1px_var(--pixoui-border-strong)]",
  running:
    "bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-accent)]",
  done: "bg-[var(--pixoui-success-subtle)] text-[var(--pixoui-success-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-success)]",
  error:
    "bg-[var(--pixoui-danger-subtle)] text-[var(--pixoui-danger-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-danger)]",
  skipped:
    "bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-muted)] shadow-[inset_0_0_0_1px_var(--pixoui-border)]",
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

/** Original pencil glyph (own drawing, currentColor). */
function PencilIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4L16.5 4.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="m14.5 6.5 3 3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Original arrow glyphs (own drawing, currentColor). */
function ArrowIcon({ direction }: { direction: "up" | "down" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d={
          direction === "up" ? "M12 19V6M6 11l6-6 6 6" : "M12 5v13M6 13l6 6 6-6"
        }
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Agent plan checklist: numbered steps with pending/running/done/
 * error/skipped markers, collapsible detail, a progress count and an
 * approve action that settles into an approved receipt. Optional
 * per-step edit and up/down reorder callbacks let the host make the
 * plan editable before approval.
 */
export function AgentPlan({
  steps,
  title = "Plan",
  description,
  approved: approvedProp,
  defaultApproved = false,
  onApprove,
  approveLabel = "Approve plan",
  approvedLabel = "Plan approved",
  onEditStep,
  onMoveStep,
  showProgress = true,
  "aria-label": ariaLabel,
  className,
}: AgentPlanProps) {
  const baseId = useId().replace(/:/g, "");
  const [internalApproved, setInternalApproved] = useState(defaultApproved);
  const approved = approvedProp ?? internalApproved;
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(
    () =>
      new Set(
        steps
          .filter(
            (step) =>
              step.detail !== undefined &&
              (step.status === "running" || step.status === "error"),
          )
          .map((step) => step.id),
      ),
  );

  const doneCount = steps.filter((step) => step.status === "done").length;
  const resolvedCount = steps.filter(
    (step) => step.status === "done" || step.status === "skipped",
  ).length;
  const hasError = steps.some((step) => step.status === "error");
  const editable =
    !approved && (onEditStep !== undefined || onMoveStep !== undefined);

  const approve = () => {
    if (approvedProp === undefined) setInternalApproved(true);
    onApprove?.();
  };

  const toggle = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: labelled plan region, not a form fieldset
    <div
      role="group"
      data-slot="agent-plan"
      data-approved={approved || undefined}
      aria-label={ariaLabel ?? "Agent plan"}
      className={cn(
        "w-full rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)]",
        "shadow-[var(--pixoui-shadow-resting),inset_0_0_0_1px_var(--pixoui-border)]",
        "flex flex-col gap-3 p-[var(--pixoui-card-padding)]",
        "font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p
          data-slot="agent-plan-title"
          className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
        >
          {title}
        </p>
        {approved ? (
          <span data-slot="agent-plan-approved">
            <Badge tone="success" size="sm">
              <ButtonCheckIcon />
              {approvedLabel}
            </Badge>
          </span>
        ) : null}
        <span className="flex-1" />
        {showProgress && steps.length > 0 ? (
          <p
            data-slot="agent-plan-progress-label"
            className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
          >
            {doneCount} of {steps.length} done
          </p>
        ) : null}
      </div>
      {description ? (
        <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]">
          {description}
        </p>
      ) : null}
      {showProgress && steps.length > 0 ? (
        <Meter
          value={resolvedCount}
          max={steps.length}
          size="sm"
          showValue={false}
          tone={hasError ? "danger" : "accent"}
          aria-label="Plan progress"
        />
      ) : null}
      {steps.length === 0 ? (
        <p
          data-slot="agent-plan-empty"
          className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-text-muted)]"
        >
          No steps yet
        </p>
      ) : (
        <ol data-slot="agent-plan-steps" className="flex flex-col">
          {steps.map((step, index) => {
            const status = step.status ?? "pending";
            const isLast = index === steps.length - 1;
            const hasDetail = step.detail !== undefined;
            const isExpanded = hasDetail && expanded.has(step.id);
            const detailId = `pixoui-plan-${baseId}-${step.id}`;
            const titleContent = (
              <>
                <span
                  className={cn(
                    "min-w-0 flex-1 text-left text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
                    status === "pending" || status === "skipped"
                      ? "text-[var(--pixoui-text-muted)]"
                      : "font-[var(--pixoui-weight-medium)]",
                    status === "skipped" && "line-through",
                  )}
                >
                  {step.title}
                  <span className="sr-only"> ({statusText[status]})</span>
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
                data-slot="agent-plan-step"
                data-status={status}
                aria-current={status === "running" ? "step" : undefined}
                className="relative flex gap-3 pb-3.5 last:pb-0"
              >
                {!isLast ? (
                  <span
                    data-slot="agent-plan-connector"
                    aria-hidden="true"
                    className={cn(
                      "absolute top-7 bottom-0 left-[11px] w-px",
                      status === "done"
                        ? "bg-[var(--pixoui-success)]"
                        : "bg-[var(--pixoui-border)]",
                    )}
                  />
                ) : null}
                <span
                  data-slot="agent-plan-marker"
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
                  ) : status === "skipped" ? (
                    <span className="h-0.5 w-2.5 rounded-full bg-current" />
                  ) : (
                    index + 1
                  )}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
                  <div className="flex items-center gap-1">
                    {hasDetail ? (
                      <button
                        type="button"
                        data-slot="agent-plan-toggle"
                        aria-expanded={isExpanded}
                        aria-controls={detailId}
                        onClick={() => toggle(step.id)}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[var(--pixoui-radius-control)] text-left focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
                      >
                        {titleContent}
                      </button>
                    ) : (
                      <div className="flex min-w-0 flex-1 items-center gap-2">
                        {titleContent}
                      </div>
                    )}
                    {editable ? (
                      <span
                        data-slot="agent-plan-step-actions"
                        className="flex shrink-0 items-center"
                      >
                        {onMoveStep ? (
                          <>
                            <IconButton
                              variant="ghost"
                              size="xs"
                              aria-label={`Move step ${index + 1} up`}
                              disabled={index === 0}
                              onClick={() => onMoveStep(step, "up")}
                            >
                              <ArrowIcon direction="up" />
                            </IconButton>
                            <IconButton
                              variant="ghost"
                              size="xs"
                              aria-label={`Move step ${index + 1} down`}
                              disabled={isLast}
                              onClick={() => onMoveStep(step, "down")}
                            >
                              <ArrowIcon direction="down" />
                            </IconButton>
                          </>
                        ) : null}
                        {onEditStep ? (
                          <IconButton
                            variant="ghost"
                            size="xs"
                            aria-label={`Edit step ${index + 1}`}
                            onClick={() => onEditStep(step)}
                          >
                            <PencilIcon />
                          </IconButton>
                        ) : null}
                      </span>
                    ) : null}
                  </div>
                  {hasDetail && isExpanded ? (
                    <div
                      id={detailId}
                      data-slot="agent-plan-detail"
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
      )}
      {!approved && steps.length > 0 ? (
        <div
          data-slot="agent-plan-actions"
          className="flex flex-wrap items-center justify-end gap-2"
        >
          <Button variant="primary" size="sm" onClick={approve}>
            {approveLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
