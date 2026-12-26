"use client";

import type { ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { Badge, type BadgeTone } from "./badge";
import { Button, ButtonCheckIcon, ButtonSpinner } from "./button";
import { cn } from "./lib/cn";

export type PermissionDecision = "allow-once" | "allow-always" | "deny";
export type PermissionRiskLevel = "low" | "medium" | "high";

export interface PermissionRequestProps {
  title: ReactNode;
  /** Why the agent needs this access. */
  description?: ReactNode;
  /** What the agent is asking access to, one line per scope. */
  scopes?: string[];
  /** The exact command or message, shown in a mono block. */
  command?: string;
  /** Affected details, behind an expandable toggle. */
  details?: ReactNode;
  riskLevel?: PermissionRiskLevel;
  /**
   * Destructive request: allow buttons turn red and, inside a stack,
   * it is excluded from Allow all.
   */
  destructive?: boolean;
  onDecision?: (decision: PermissionDecision) => void;
  /**
   * Controlled resolved decision. Omit for internal state: choosing an
   * option collapses the card to a receipt immediately. Pass `null` to
   * force the unresolved card.
   */
  resolved?: PermissionDecision | null;
  /**
   * Page-wide keyboard scope for the request the chat is blocked on:
   * Enter allows once, Esc denies. Only enable on one request at a time.
   */
  keyboardScope?: boolean;
  disabled?: boolean;
  allowOnceLabel?: ReactNode;
  allowAlwaysLabel?: ReactNode;
  denyLabel?: ReactNode;
  className?: string;
}

const riskBadge: Record<
  PermissionRiskLevel,
  { tone: BadgeTone; label: string }
> = {
  low: { tone: "success", label: "Low risk" },
  medium: { tone: "warning", label: "Medium risk" },
  high: { tone: "danger", label: "High risk" },
};

const resolvedText: Record<PermissionDecision, string> = {
  "allow-once": "Allowed once",
  "allow-always": "Allowed always",
  deny: "Denied",
};

/** Original shield glyph (own drawing, currentColor). */
function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M12 3.5 5 6v5.2c0 4.4 2.9 7.6 7 9.3 4.1-1.7 7-4.9 7-9.3V6l-7-2.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="m9 11.8 2.2 2.2L15.4 9.8"
        stroke="currentColor"
        strokeWidth="1.8"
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

const shellClass =
  "w-full font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)] rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] shadow-[var(--pixoui-shadow-resting),inset_0_0_0_1px_var(--pixoui-border)]";

/**
 * One agent permission request: title, reason, the exact command or
 * scopes it touches, and the decision. Resolved state collapses to a
 * receipt row, same as ApprovalCard. For a queue of requests use
 * PermissionRequestStack.
 */
export function PermissionRequest({
  title,
  description,
  scopes = [],
  command,
  details,
  riskLevel = "low",
  destructive = false,
  onDecision,
  resolved,
  keyboardScope = false,
  disabled = false,
  allowOnceLabel = "Allow once",
  allowAlwaysLabel = "Allow always",
  denyLabel = "Deny",
  className,
}: PermissionRequestProps) {
  const [uncontrolled, setUncontrolled] = useState<PermissionDecision | null>(
    null,
  );
  const [detailsOpen, setDetailsOpen] = useState(false);
  const decision = resolved === undefined ? uncontrolled : resolved;
  const titleId = `pixoui-permission-${useId().replace(/:/g, "")}`;
  const detailsId = `${titleId}-details`;
  const risk = riskBadge[destructive ? "high" : riskLevel];

  const decideRef = useRef<(next: PermissionDecision) => void>(() => {});
  decideRef.current = (next: PermissionDecision) => {
    if (disabled || decision !== null) return;
    if (resolved === undefined) setUncontrolled(next);
    onDecision?.(next);
  };
  const decide = (next: PermissionDecision) => decideRef.current(next);

  useEffect(() => {
    if (!keyboardScope || decision !== null || disabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        decideRef.current("allow-once");
      } else if (event.key === "Escape") {
        event.preventDefault();
        decideRef.current("deny");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keyboardScope, decision, disabled]);

  if (decision !== null) {
    const allowed = decision !== "deny";
    return (
      // biome-ignore lint/a11y/useSemanticElements: labelled permission receipt, not a form fieldset
      <div
        role="group"
        data-slot="permission-request"
        data-decision={decision}
        data-risk={riskLevel}
        data-destructive={destructive || undefined}
        aria-labelledby={titleId}
        className={cn(
          shellClass,
          "flex items-center gap-2.5 px-3.5 py-2.5",
          className,
        )}
      >
        <span
          data-slot="permission-request-status-icon"
          aria-hidden="true"
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full [&_svg]:size-3.5",
            allowed
              ? "bg-[var(--pixoui-success-subtle)] text-[var(--pixoui-success-strong)]"
              : "bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-secondary)]",
          )}
        >
          {allowed ? <ButtonCheckIcon /> : <CrossIcon />}
        </span>
        <p
          id={titleId}
          className="min-w-0 flex-1 truncate text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
        >
          {title}
        </p>
        <span
          data-slot="permission-request-status"
          className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]"
        >
          {resolvedText[decision]}
        </span>
      </div>
    );
  }

  return (
    // biome-ignore lint/a11y/useSemanticElements: labelled permission card, not a form fieldset
    <div
      role="group"
      data-slot="permission-request"
      data-risk={riskLevel}
      data-destructive={destructive || undefined}
      aria-labelledby={titleId}
      className={cn(
        shellClass,
        "flex flex-col gap-3 p-[var(--pixoui-card-padding)]",
        disabled && "opacity-[var(--pixoui-disabled-opacity)]",
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <span
          data-slot="permission-request-icon"
          aria-hidden="true"
          className={cn(
            "mt-0.5 shrink-0 [&_svg]:size-[var(--pixoui-icon-lg)]",
            destructive
              ? "text-[var(--pixoui-danger-strong)]"
              : "text-[var(--pixoui-text-secondary)]",
          )}
        >
          <ShieldIcon />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p
            id={titleId}
            className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
          >
            {title}
          </p>
          {description ? (
            <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]">
              {description}
            </p>
          ) : null}
        </div>
        <Badge tone={risk.tone} dot>
          {risk.label}
        </Badge>
      </div>
      {command ? (
        <p
          data-slot="permission-request-command"
          className="overflow-x-auto rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-surface-soft)] px-3.5 py-2.5 font-[family-name:var(--pixoui-font-mono)] text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] whitespace-nowrap shadow-[inset_0_0_0_1px_var(--pixoui-border-subtle)]"
        >
          {command}
        </p>
      ) : null}
      {scopes.length > 0 ? (
        <ul
          data-slot="permission-request-scopes"
          className="flex flex-col gap-1 rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-surface-soft)] px-3.5 py-2.5 shadow-[inset_0_0_0_1px_var(--pixoui-border-subtle)]"
        >
          {scopes.map((scope) => (
            <li
              key={scope}
              className="flex items-center gap-2 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-text-secondary)] [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-[var(--pixoui-text-muted)]"
            >
              <ButtonCheckIcon />
              <span className="min-w-0">{scope}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {details ? (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            data-slot="permission-request-details-toggle"
            aria-expanded={detailsOpen}
            aria-controls={detailsId}
            onClick={() => setDetailsOpen((open) => !open)}
            className="flex cursor-pointer items-center gap-1 self-start rounded-[var(--pixoui-radius-control)] text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-text-secondary)] hover:text-[var(--pixoui-foreground)] focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
          >
            Details
            <ChevronIcon
              className={cn(
                "size-3.5 motion-safe:transition-transform motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
                detailsOpen && "rotate-180",
              )}
            />
          </button>
          {detailsOpen ? (
            <div
              id={detailsId}
              data-slot="permission-request-details"
              className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]"
            >
              {details}
            </div>
          ) : null}
        </div>
      ) : null}
      <div
        data-slot="permission-request-actions"
        className="flex flex-wrap items-center justify-end gap-2"
      >
        <Button
          variant="ghost"
          disabled={disabled}
          onClick={() => decide("deny")}
        >
          {denyLabel}
        </Button>
        <Button
          variant={destructive ? "destructive" : "secondary"}
          disabled={disabled}
          onClick={() => decide("allow-once")}
        >
          {allowOnceLabel}
        </Button>
        <Button
          variant={
            destructive || riskLevel === "high" ? "destructive" : "primary"
          }
          disabled={disabled}
          onClick={() => decide("allow-always")}
        >
          {allowAlwaysLabel}
        </Button>
      </div>
    </div>
  );
}

export interface PermissionStackRequest {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  scopes?: string[];
  command?: string;
  details?: ReactNode;
  riskLevel?: PermissionRiskLevel;
  /** Red allow buttons; excluded from Allow all. */
  destructive?: boolean;
}

export type PermissionStackPhase = "waiting" | "working" | "done";

export interface PermissionRequestStackProps {
  requests: PermissionStackRequest[];
  /** Controlled decisions map (request id → decision). */
  decisions?: Record<string, PermissionDecision>;
  onDecision?: (id: string, decision: PermissionDecision) => void;
  /** Called with the ids Allow all covered (waiting, non-destructive). */
  onAllowAll?: (ids: string[]) => void;
  /**
   * Host phase: waiting while answers are pending, working while the
   * allowed actions run, done when finished. Defaults to waiting, then
   * done once every request is answered.
   */
  phase?: PermissionStackPhase;
  workingLabel?: ReactNode;
  /** Finished line, e.g. a time label from the host. */
  doneLabel?: ReactNode;
  /**
   * Ms the answered record stays open before folding into one row.
   * Defaults to 2400; pass Infinity to never fold.
   */
  foldDelay?: number;
  /** Enter allows once / Esc denies the request being answered. */
  keyboardScope?: boolean;
  allowAllLabel?: ReactNode;
  className?: string;
}

/**
 * Queue of permission requests answered one at a time (only the first
 * waiting card is interactive). Allow all covers only currently
 * waiting requests and never destructive ones. After the last answer
 * the stack becomes a record — allowed tick off, denied fade — then
 * folds into a single reopenable row.
 */
export function PermissionRequestStack({
  requests,
  decisions,
  onDecision,
  onAllowAll,
  phase,
  workingLabel = "Working…",
  doneLabel = "Done",
  foldDelay = 2400,
  keyboardScope = false,
  allowAllLabel = "Allow all",
  className,
}: PermissionRequestStackProps) {
  const [uncontrolled, setUncontrolled] = useState<
    Record<string, PermissionDecision>
  >({});
  const [folded, setFolded] = useState(false);
  const resolvedDecisions = decisions ?? uncontrolled;
  const waiting = requests.filter((request) => !resolvedDecisions[request.id]);
  const allAnswered = requests.length > 0 && waiting.length === 0;
  const resolvedPhase: PermissionStackPhase =
    phase ?? (allAnswered ? "done" : "waiting");
  const allowAllIds = waiting
    .filter((request) => !request.destructive)
    .map((request) => request.id);

  useEffect(() => {
    if (!allAnswered || folded || !Number.isFinite(foldDelay)) return;
    const timer = setTimeout(() => setFolded(true), foldDelay);
    return () => clearTimeout(timer);
  }, [allAnswered, folded, foldDelay]);

  const decide = (id: string, decision: PermissionDecision) => {
    if (decisions === undefined) {
      setUncontrolled((current) => ({ ...current, [id]: decision }));
    }
    onDecision?.(id, decision);
  };

  const allowAll = () => {
    if (decisions === undefined) {
      setUncontrolled((current) => {
        const next = { ...current };
        for (const id of allowAllIds) next[id] = "allow-once";
        return next;
      });
    }
    for (const id of allowAllIds) onDecision?.(id, "allow-once");
    onAllowAll?.(allowAllIds);
  };

  if (allAnswered && folded) {
    const allowedCount = requests.filter(
      (request) => resolvedDecisions[request.id] !== "deny",
    ).length;
    const deniedCount = requests.length - allowedCount;
    return (
      <div
        data-slot="permission-request-stack"
        data-phase={resolvedPhase}
        className={cn(shellClass, className)}
      >
        <button
          type="button"
          data-slot="permission-request-stack-receipt"
          aria-expanded={false}
          onClick={() => setFolded(false)}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-[var(--pixoui-radius-panel)] px-3.5 py-2.5 text-left focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
        >
          <span
            aria-hidden="true"
            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-secondary)] [&_svg]:size-3.5"
          >
            <ShieldIcon />
          </span>
          <span className="min-w-0 flex-1 truncate text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]">
            {allowedCount} allowed
            {deniedCount > 0 ? ` · ${deniedCount} denied` : ""}
          </span>
          <span className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]">
            {resolvedPhase === "working" ? workingLabel : doneLabel}
          </span>
          <ChevronIcon className="size-4 shrink-0 text-[var(--pixoui-text-muted)]" />
        </button>
      </div>
    );
  }

  return (
    <div
      data-slot="permission-request-stack"
      data-phase={resolvedPhase}
      className={cn("flex w-full flex-col gap-2", className)}
    >
      {!allAnswered && allowAllIds.length > 1 ? (
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]">
            {waiting.length} requests waiting
            {waiting.some((request) => request.destructive)
              ? " · destructive excluded from Allow all"
              : ""}
          </p>
          <Button variant="secondary" size="sm" onClick={allowAll}>
            {allowAllLabel}
          </Button>
        </div>
      ) : null}
      {requests.map((request, index) => {
        const decision = resolvedDecisions[request.id];
        const isCurrent = !decision && waiting[0]?.id === request.id;
        if (allAnswered) {
          const allowed = decision !== "deny";
          return (
            <div
              key={request.id}
              data-slot="permission-request-record"
              data-decision={decision}
              className={cn(
                shellClass,
                "flex items-center gap-2.5 px-3.5 py-2.5",
                !allowed && "opacity-[var(--pixoui-disabled-opacity)]",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full [&_svg]:size-3.5",
                  allowed
                    ? "bg-[var(--pixoui-success-subtle)] text-[var(--pixoui-success-strong)]"
                    : "bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-secondary)]",
                )}
              >
                {allowed ? <ButtonCheckIcon /> : <CrossIcon />}
              </span>
              <span className="min-w-0 flex-1 truncate text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]">
                {request.title}
              </span>
              <span className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]">
                {decision ? resolvedText[decision] : ""}
              </span>
            </div>
          );
        }
        return (
          <PermissionRequest
            key={request.id}
            title={request.title}
            description={request.description}
            scopes={request.scopes}
            command={request.command}
            details={request.details}
            riskLevel={request.riskLevel}
            destructive={request.destructive}
            resolved={decision ?? null}
            disabled={!isCurrent}
            keyboardScope={keyboardScope && isCurrent}
            onDecision={(next) => decide(request.id, next)}
            className={cn(index > 0 && !decision && "mx-1")}
          />
        );
      })}
      {allAnswered ? (
        <p
          data-slot="permission-request-stack-status"
          role="status"
          className="flex items-center gap-2 px-1 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)] [&_svg]:size-3.5"
        >
          {resolvedPhase === "working" ? <ButtonSpinner /> : null}
          {resolvedPhase === "working" ? workingLabel : doneLabel}
        </p>
      ) : null}
    </div>
  );
}
