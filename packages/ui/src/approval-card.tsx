"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";
import { Button, ButtonCheckIcon, ButtonSpinner } from "./button";
import { ConfirmButton } from "./confirm-button";
import { cn } from "./lib/cn";

export type ApprovalPhase =
  "waiting" | "working" | "done" | "denied" | "failed";
export type ApprovalChangeStatus = "pending" | "running" | "done" | "failed";

export interface ApprovalChange {
  id?: string;
  label: ReactNode;
  /** Ticks off as work proceeds. Default "pending". */
  status?: ApprovalChangeStatus;
  /** Per-state wording shown at the row end; defaults per status. */
  statusLabel?: ReactNode;
}

export interface ApprovalCardProps {
  /** The question being approved. */
  title: ReactNode;
  description?: ReactNode;
  /** Short topic shown in the receipt instead of the full question. */
  topic?: ReactNode;
  /** Why the agent is asking. */
  reason?: ReactNode;
  /** Which rule triggered the ask. */
  rule?: ReactNode;
  /** Exact list of changes the action will make (2–5 recommended). */
  changes?: ApprovalChange[];
  /** Extra details/diff slot under the changes list. */
  children?: ReactNode;
  /** Leading icon slot in the header. */
  icon?: ReactNode;
  /**
   * Host-controlled phase (default "waiting"). The card runs nothing
   * itself: onApprove/onDeny tell the host, which advances the phase
   * through working to done/failed. Omit for internal state, where
   * approve/deny resolve the card immediately.
   */
  phase?: ApprovalPhase;
  defaultPhase?: ApprovalPhase;
  onApprove?: () => void;
  onDeny?: () => void;
  /** Retry action shown when phase is "failed" (card stays open). */
  onRetry?: () => void;
  approveLabel?: ReactNode;
  denyLabel?: ReactNode;
  retryLabel?: ReactNode;
  /**
   * Approving is press-and-hold (~1.2s) by default so it cannot happen
   * by accident. Set false for single-click on small requests.
   */
  holdToApprove?: boolean;
  /** Hold duration in ms. Defaults to 1200. */
  holdDuration?: number;
  /** Per-phase line wording. */
  workingLabel?: ReactNode;
  doneLabel?: ReactNode;
  deniedLabel?: ReactNode;
  failedLabel?: ReactNode;
  className?: string;
}

const changeStatusLabel: Record<ApprovalChangeStatus, string> = {
  pending: "Pending",
  running: "Running",
  done: "Done",
  failed: "Failed",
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

function ChangeRow({ change }: { change: ApprovalChange }) {
  const status = change.status ?? "pending";
  return (
    <li
      data-slot="approval-card-change"
      data-status={status}
      className="flex items-center gap-2.5 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]"
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-full [&_svg]:size-3",
          status === "done" &&
            "bg-[var(--pixoui-success-subtle)] text-[var(--pixoui-success-strong)]",
          status === "failed" &&
            "bg-[var(--pixoui-danger-subtle)] text-[var(--pixoui-danger-strong)]",
          status === "running" &&
            "bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)]",
          status === "pending" &&
            "bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-muted)] shadow-[inset_0_0_0_1px_var(--pixoui-border)]",
        )}
      >
        {status === "done" ? (
          <ButtonCheckIcon />
        ) : status === "failed" ? (
          <CrossIcon />
        ) : status === "running" ? (
          <ButtonSpinner />
        ) : (
          <span className="size-1.5 rounded-full bg-current" />
        )}
      </span>
      <span
        className={cn(
          "min-w-0 flex-1",
          status === "pending"
            ? "text-[var(--pixoui-text-secondary)]"
            : "text-[var(--pixoui-foreground)]",
        )}
      >
        {change.label}
      </span>
      <span className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]">
        {change.statusLabel ?? changeStatusLabel[status]}
      </span>
    </li>
  );
}

/**
 * Human-in-the-loop gate before an irreversible agent action: the
 * question, the exact changes it will make (each ticking off as work
 * proceeds), and optionally why it is asking and which rule triggered
 * it. Approving is press-and-hold by default. Done/denied fold into a
 * one-row receipt that can be reopened; failed keeps the card open
 * with a retry action.
 */
export function ApprovalCard({
  title,
  description,
  topic,
  reason,
  rule,
  changes,
  children,
  icon,
  phase,
  defaultPhase = "waiting",
  onApprove,
  onDeny,
  onRetry,
  approveLabel = "Approve",
  denyLabel = "Deny",
  retryLabel = "Retry",
  holdToApprove = true,
  holdDuration = 1200,
  workingLabel = "Working…",
  doneLabel = "Done",
  deniedLabel = "Denied",
  failedLabel = "Failed",
  className,
}: ApprovalCardProps) {
  const [uncontrolledPhase, setUncontrolledPhase] =
    useState<ApprovalPhase>(defaultPhase);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const resolvedPhase = phase ?? uncontrolledPhase;
  const titleId = `pixoui-approval-${useId().replace(/:/g, "")}`;
  const detailsId = `${titleId}-details`;

  const approve = () => {
    if (phase === undefined) setUncontrolledPhase("done");
    onApprove?.();
  };
  const deny = () => {
    if (phase === undefined) setUncontrolledPhase("denied");
    onDeny?.();
  };

  const shell = cn(
    "w-full font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
    "rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)]",
    "shadow-[var(--pixoui-shadow-resting),inset_0_0_0_1px_var(--pixoui-border)]",
    className,
  );

  const body = (
    <>
      {description ? (
        <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]">
          {description}
        </p>
      ) : null}
      {reason ? (
        <p
          data-slot="approval-card-reason"
          className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]"
        >
          {reason}
        </p>
      ) : null}
      {changes && changes.length > 0 ? (
        <ul
          data-slot="approval-card-changes"
          className="flex flex-col gap-2 rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-surface-soft)] px-3.5 py-3 shadow-[inset_0_0_0_1px_var(--pixoui-border-subtle)]"
        >
          {changes.map((change, index) => (
            <ChangeRow key={change.id ?? index} change={change} />
          ))}
        </ul>
      ) : null}
      {children ? (
        <div
          data-slot="approval-card-details"
          className="rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-surface-soft)] px-3.5 py-3 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] shadow-[inset_0_0_0_1px_var(--pixoui-border-subtle)]"
        >
          {children}
        </div>
      ) : null}
      {rule ? (
        <p
          data-slot="approval-card-rule"
          className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]"
        >
          {rule}
        </p>
      ) : null}
    </>
  );

  if (resolvedPhase === "done" || resolvedPhase === "denied") {
    const done = resolvedPhase === "done";
    return (
      // biome-ignore lint/a11y/useSemanticElements: labelled approval receipt, not a form fieldset
      <div
        role="group"
        data-slot="approval-card"
        data-phase={resolvedPhase}
        aria-labelledby={titleId}
        className={shell}
      >
        <button
          type="button"
          data-slot="approval-card-receipt"
          aria-expanded={receiptOpen}
          aria-controls={detailsId}
          onClick={() => setReceiptOpen((open) => !open)}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-[var(--pixoui-radius-panel)] px-3.5 py-2.5 text-left focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
        >
          <span
            data-slot="approval-card-status-icon"
            aria-hidden="true"
            className={cn(
              "flex size-6 shrink-0 items-center justify-center rounded-full [&_svg]:size-3.5",
              done
                ? "bg-[var(--pixoui-success-subtle)] text-[var(--pixoui-success-strong)]"
                : "bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-secondary)]",
            )}
          >
            {done ? <ButtonCheckIcon /> : <CrossIcon />}
          </span>
          <span
            id={titleId}
            className="min-w-0 flex-1 truncate text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
          >
            {topic ?? title}
          </span>
          <span
            data-slot="approval-card-status"
            className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]"
          >
            {done ? doneLabel : deniedLabel}
          </span>
          <ChevronIcon
            className={cn(
              "size-4 shrink-0 text-[var(--pixoui-text-muted)]",
              "motion-safe:transition-transform motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
              receiptOpen && "rotate-180",
            )}
          />
        </button>
        {receiptOpen ? (
          <div
            id={detailsId}
            className="flex flex-col gap-3 px-[var(--pixoui-card-padding)] pb-[var(--pixoui-card-padding)]"
          >
            {body}
          </div>
        ) : null}
      </div>
    );
  }

  const working = resolvedPhase === "working";
  const failed = resolvedPhase === "failed";
  return (
    // biome-ignore lint/a11y/useSemanticElements: labelled approval card, not a form fieldset
    <div
      role="group"
      data-slot="approval-card"
      data-phase={resolvedPhase}
      aria-labelledby={titleId}
      aria-busy={working || undefined}
      className={cn(
        shell,
        "flex flex-col gap-3 p-[var(--pixoui-card-padding)]",
      )}
    >
      <div className="flex items-start gap-2.5">
        {icon ? (
          <span
            data-slot="approval-card-icon"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-[var(--pixoui-text-secondary)] [&_svg]:size-[var(--pixoui-icon-md)]"
          >
            {icon}
          </span>
        ) : null}
        <p
          id={titleId}
          className="min-w-0 flex-1 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
        >
          {title}
        </p>
        {failed ? (
          <span
            data-slot="approval-card-status"
            role="status"
            className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-danger-strong)]"
          >
            {failedLabel}
          </span>
        ) : null}
      </div>
      {body}
      {working ? (
        <p
          data-slot="approval-card-working"
          role="status"
          className="flex items-center gap-2 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-text-secondary)] [&_svg]:size-[var(--pixoui-icon-md)]"
        >
          <ButtonSpinner />
          {workingLabel}
        </p>
      ) : failed ? (
        <div
          data-slot="approval-card-actions"
          className="flex flex-wrap items-center justify-end gap-2"
        >
          <Button variant="ghost" onClick={deny}>
            {denyLabel}
          </Button>
          {onRetry ? (
            <Button variant="primary" onClick={onRetry}>
              {retryLabel}
            </Button>
          ) : null}
        </div>
      ) : (
        <div
          data-slot="approval-card-actions"
          className="flex flex-wrap items-center justify-end gap-2"
        >
          <Button variant="ghost" onClick={deny}>
            {denyLabel}
          </Button>
          {holdToApprove ? (
            <ConfirmButton
              mode="hold"
              variant="primary"
              holdDuration={holdDuration}
              confirmLabel="Keep holding to approve…"
              onConfirm={approve}
            >
              {approveLabel}
            </ConfirmButton>
          ) : (
            <Button variant="primary" onClick={approve}>
              {approveLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
