"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";
import { AgentAvatar } from "./agent-avatar";
import { Button, ButtonCheckIcon } from "./button";
import { cn } from "./lib/cn";

export type HandoffStatus = "pending" | "accepted" | "declined";

export interface HandoffAgent {
  name: string;
  src?: string;
  /** Role line under the name, e.g. "Research" or "Code review". */
  role?: ReactNode;
}

export interface AgentHandoffProps {
  from: HandoffAgent;
  to: HandoffAgent;
  /** Why the work is moving, e.g. "Needs a specialist for the migration". */
  reason?: ReactNode;
  /** Context that travels with the handoff; expandable when present. */
  contextSummary?: ReactNode;
  /** Toggle wording for the context. Defaults to "Context summary". */
  contextLabel?: ReactNode;
  /** Start with the context expanded. Default false. */
  defaultContextOpen?: boolean;
  /**
   * Host-controlled status (default "pending"). Omit for internal
   * state, where accept/decline resolve the card immediately into a
   * receipt.
   */
  status?: HandoffStatus;
  defaultStatus?: HandoffStatus;
  onAccept?: () => void;
  onDecline?: () => void;
  acceptLabel?: ReactNode;
  declineLabel?: ReactNode;
  /** When the handoff was requested (epoch ms, Date, or preformatted). */
  timestamp?: number | Date | string;
  className?: string;
}

/** Original arrow glyph (own drawing, currentColor). */
function ArrowGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M4 12h15m0 0-6-6m6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Original cross glyph (own drawing, currentColor). */
function CrossGlyph({ className }: { className?: string }) {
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
function ChevronGlyph({ className }: { className?: string }) {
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

function formatTimestamp(timestamp: number | Date | string): string {
  if (typeof timestamp === "string") return timestamp;
  const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function AgentSide({
  agent,
  state,
  align = "start",
}: {
  agent: HandoffAgent;
  state: "idle" | "working" | "waiting" | "done";
  align?: "start" | "end";
}) {
  return (
    <span
      className={cn(
        "flex min-w-0 items-center gap-2.5",
        align === "end" && "flex-row-reverse text-end",
      )}
    >
      <AgentAvatar name={agent.name} src={agent.src} size="md" state={state} />
      <span className="min-w-0">
        <span className="block truncate text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]">
          {agent.name}
        </span>
        {agent.role ? (
          <span className="block truncate text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]">
            {agent.role}
          </span>
        ) : null}
      </span>
    </span>
  );
}

/**
 * One agent handing work to another: who is passing, who receives, why,
 * and the context that travels with it. Accept/decline resolve the
 * card into a one-row receipt that can be reopened for the details.
 */
export function AgentHandoff({
  from,
  to,
  reason,
  contextSummary,
  contextLabel = "Context summary",
  defaultContextOpen = false,
  status,
  defaultStatus = "pending",
  onAccept,
  onDecline,
  acceptLabel = "Accept handoff",
  declineLabel = "Decline",
  timestamp,
  className,
}: AgentHandoffProps) {
  const [uncontrolledStatus, setUncontrolledStatus] =
    useState<HandoffStatus>(defaultStatus);
  const [contextOpen, setContextOpen] = useState(defaultContextOpen);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const resolvedStatus = status ?? uncontrolledStatus;
  const baseId = `pixoui-handoff-${useId().replace(/:/g, "")}`;
  const titleId = `${baseId}-title`;
  const contextId = `${baseId}-context`;
  const detailsId = `${baseId}-details`;

  const accept = () => {
    if (status === undefined) setUncontrolledStatus("accepted");
    onAccept?.();
  };
  const decline = () => {
    if (status === undefined) setUncontrolledStatus("declined");
    onDecline?.();
  };

  const shell = cn(
    "w-full font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
    "rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)]",
    "shadow-[var(--pixoui-shadow-resting),inset_0_0_0_1px_var(--pixoui-border)]",
    className,
  );

  const contextBlock = contextSummary ? (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        data-slot="agent-handoff-context-toggle"
        aria-expanded={contextOpen}
        aria-controls={contextId}
        onClick={() => setContextOpen((open) => !open)}
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 self-start rounded-[var(--pixoui-radius-button)] px-1 py-0.5",
          "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-text-secondary)]",
          "hover:text-[var(--pixoui-foreground)]",
          "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
        )}
      >
        <ChevronGlyph
          className={cn(
            "size-3.5 shrink-0",
            "motion-safe:transition-transform motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
            contextOpen && "rotate-180",
          )}
        />
        {contextLabel}
      </button>
      {contextOpen ? (
        <div
          id={contextId}
          data-slot="agent-handoff-context"
          className="rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-surface-soft)] px-3.5 py-3 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-text-secondary)] shadow-[inset_0_0_0_1px_var(--pixoui-border-subtle)]"
        >
          {contextSummary}
        </div>
      ) : null}
    </div>
  ) : null;

  if (resolvedStatus !== "pending") {
    const accepted = resolvedStatus === "accepted";
    return (
      // biome-ignore lint/a11y/useSemanticElements: labelled handoff receipt, not a form fieldset
      <div
        role="group"
        data-slot="agent-handoff"
        data-status={resolvedStatus}
        aria-labelledby={titleId}
        className={shell}
      >
        <button
          type="button"
          data-slot="agent-handoff-receipt"
          aria-expanded={receiptOpen}
          aria-controls={detailsId}
          onClick={() => setReceiptOpen((open) => !open)}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-[var(--pixoui-radius-panel)] px-3.5 py-2.5 text-left focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
        >
          <span
            data-slot="agent-handoff-status-icon"
            aria-hidden="true"
            className={cn(
              "flex size-6 shrink-0 items-center justify-center rounded-full [&_svg]:size-3.5",
              accepted
                ? "bg-[var(--pixoui-success-subtle)] text-[var(--pixoui-success-strong)]"
                : "bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-secondary)]",
            )}
          >
            {accepted ? <ButtonCheckIcon /> : <CrossGlyph />}
          </span>
          <span
            id={titleId}
            className="min-w-0 flex-1 truncate text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
          >
            {accepted
              ? `Handed off to ${to.name}`
              : `Handoff to ${to.name} declined`}
          </span>
          {timestamp !== undefined ? (
            <span
              data-slot="agent-handoff-timestamp"
              className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
            >
              {formatTimestamp(timestamp)}
            </span>
          ) : null}
          <ChevronGlyph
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
            <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]">
              {from.name} → {to.name}
              {reason ? <> · {reason}</> : null}
            </p>
            {contextBlock}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: labelled handoff card, not a form fieldset
    <div
      role="group"
      data-slot="agent-handoff"
      data-status={resolvedStatus}
      aria-labelledby={titleId}
      className={cn(
        shell,
        "flex flex-col gap-3 p-[var(--pixoui-card-padding)]",
      )}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p
          id={titleId}
          className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
        >
          Handoff request
        </p>
        {timestamp !== undefined ? (
          <span
            data-slot="agent-handoff-timestamp"
            className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
          >
            {formatTimestamp(timestamp)}
          </span>
        ) : null}
      </div>

      <div
        data-slot="agent-handoff-agents"
        className="flex items-center justify-between gap-3 rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-surface-soft)] px-3.5 py-3 shadow-[inset_0_0_0_1px_var(--pixoui-border-subtle)]"
      >
        <AgentSide agent={from} state="waiting" />
        <ArrowGlyph className="size-5 shrink-0 text-[var(--pixoui-text-muted)]" />
        <AgentSide agent={to} state="idle" align="end" />
      </div>

      {reason ? (
        <p
          data-slot="agent-handoff-reason"
          className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-text-secondary)]"
        >
          {reason}
        </p>
      ) : null}

      {contextBlock}

      <div
        data-slot="agent-handoff-actions"
        className="flex flex-wrap items-center justify-end gap-2"
      >
        <Button variant="ghost" onClick={decline}>
          {declineLabel}
        </Button>
        <Button variant="primary" onClick={accept}>
          {acceptLabel}
        </Button>
      </div>
    </div>
  );
}
