"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { cn } from "./lib/cn";

/**
 * Chat status vocabulary shared across the AI components.
 * "thinking" and "done" are accepted as aliases for "streaming" and
 * "ready" and are normalised before rendering.
 */
export type ThinkingStatus =
  "submitted" | "streaming" | "ready" | "error" | "thinking" | "done";

type NormalisedStatus = "submitted" | "streaming" | "ready" | "error";

function normalise(status: ThinkingStatus): NormalisedStatus {
  if (status === "thinking") return "streaming";
  if (status === "done") return "ready";
  return status;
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

/** Original flag glyph (own drawing, currentColor). */
function FlagIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M6 21V4"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M6 5c3-2 6 2 11 0v8c-5 2-8-2-11 0"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StatusGlyph({
  status,
  mark,
  size,
}: {
  status: NormalisedStatus;
  mark: "orb" | "dots" | "none";
  size: "sm" | "md";
}) {
  const iconSize =
    size === "md"
      ? "size-[var(--pixoui-icon-md)]"
      : "size-[var(--pixoui-icon-sm)]";
  if (status === "ready") {
    return (
      <svg
        data-slot="thinking-state-glyph"
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={cn(iconSize, "shrink-0 text-[var(--pixoui-success)]")}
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
  if (status === "error") {
    return (
      <svg
        data-slot="thinking-state-glyph"
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className={cn(iconSize, "shrink-0 text-[var(--pixoui-danger)]")}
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
          d="M12 7.5v5.5"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="12" cy="16.5" r="1.4" fill="currentColor" />
      </svg>
    );
  }
  if (mark === "none") return null;
  if (mark === "dots") {
    return (
      <span
        data-slot="thinking-state-glyph"
        aria-hidden="true"
        className={cn(iconSize, "inline-flex shrink-0 items-center gap-0.5")}
      >
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            style={{ animationDelay: `${index * 180}ms` }}
            className="size-1 animate-pulse rounded-full bg-[var(--pixoui-accent)] motion-reduce:animate-none"
          />
        ))}
      </span>
    );
  }
  return (
    <span
      data-slot="thinking-state-glyph"
      aria-hidden="true"
      className={cn(
        iconSize,
        "relative inline-flex shrink-0 items-center justify-center",
      )}
    >
      <span className="absolute size-2.5 animate-ping rounded-full bg-[var(--pixoui-accent)] opacity-40 motion-reduce:animate-none" />
      <span className="relative size-2 animate-pulse rounded-full bg-[var(--pixoui-accent)] motion-reduce:animate-none" />
    </span>
  );
}

function formatElapsed(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return `${minutes}m ${rest}s`;
}

const statusAnnouncement: Record<NormalisedStatus, string> = {
  submitted: "Thinking",
  streaming: "Thinking",
  ready: "Thinking complete",
  error: "Thinking failed",
};

export interface ThinkingStateProps {
  /**
   * Chat status. "submitted"/"streaming" count the timer and animate the
   * words; "ready" folds the row to a "Thought for Xs" summary; "error"
   * ends it as failed. Defaults to "streaming".
   */
  status?: ThinkingStatus;
  /** Current-activity words, e.g. "Searching the docs". */
  label?: ReactNode;
  /** Alias for `label`. */
  words?: string;
  /**
   * Head wording: "working" uses Thinking/Thought phrasing, "action"
   * names the activity (Working/Finished). Defaults to "working".
   */
  headMode?: "working" | "action";
  /** Animated activity mark while working. Defaults to "orb". */
  mark?: "orb" | "dots" | "none";
  /** "sm" suits chat/cards; "md" is the larger standalone size. */
  size?: "sm" | "md";
  /** Epoch ms when thinking started; the timer counts up from it. */
  startedAt?: number;
  /**
   * Elapsed seconds: a starting offset that keeps ticking while working,
   * or a fixed value for replaying past messages once ready/error.
   * Takes precedence over `startedAt`.
   */
  elapsedSeconds?: number;
  /** Hide the elapsed timer even when timing props are given. */
  hideElapsed?: boolean;
  /**
   * Problem/retry note (e.g. "Retried once"). Stays visible in every
   * state, including after the row folds to its summary.
   */
  flag?: string;
  /** Controlled open state for the step list. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Optional step children: turns the row into an expandable list.
   * Without steps the row is plain, non-focusable text. When status
   * reaches ready/error the list folds shut unless the user opened it.
   */
  children?: ReactNode;
  className?: string;
}

/**
 * One-line activity row shown while an agent works: animated mark,
 * current-activity words and an elapsed timer. When the answer starts
 * (status "ready") it folds down to a summary of how long it took,
 * keeping any flag note visible.
 *
 * Accessibility: the timer is aria-hidden and never announced; a visually
 * hidden polite live region announces only status changes. With step
 * children the header is a real button (aria-expanded/aria-controls,
 * keyboard open/close); without them it is plain text.
 */
export function ThinkingState({
  status: statusProp = "streaming",
  label,
  words,
  headMode = "working",
  mark = "orb",
  size = "sm",
  startedAt,
  elapsedSeconds,
  hideElapsed = false,
  flag,
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  className,
}: ThinkingStateProps) {
  const status = normalise(statusProp);
  const working = status === "submitted" || status === "streaming";

  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const expanded = open ?? internalOpen;
  const userToggled = useRef(false);
  const detailId = useId().replace(/:/g, "");
  const headerId = `pixoui-thinking-header-${detailId}`;

  // Fold to the summary when work ends, unless the user opened the list
  // themselves or the open state is controlled.
  useEffect(() => {
    if (!working && open === undefined && !userToggled.current) {
      setInternalOpen(false);
    }
  }, [working, open]);

  // Timer: counts from startedAt / elapsedSeconds / mount (in that order)
  // while working, then freezes. A row that mounts already ready with no
  // timing props shows no timer instead of a bogus "0s".
  const mountedAt = useRef(Date.now());
  const [sawWorking] = useState(working);
  const computeElapsed = () => {
    if (elapsedSeconds != null) return elapsedSeconds;
    const base = startedAt ?? mountedAt.current;
    return (Date.now() - base) / 1000;
  };
  const [elapsed, setElapsed] = useState(computeElapsed);
  // biome-ignore lint/correctness/useExhaustiveDependencies: computeElapsed reads the listed props; re-running on their change re-bases the timer
  useEffect(() => {
    setElapsed(computeElapsed());
    if (!working) return;
    const base = Date.now() - computeElapsed() * 1000;
    const timer = setInterval(() => {
      setElapsed((Date.now() - base) / 1000);
    }, 500);
    return () => clearInterval(timer);
  }, [working, startedAt, elapsedSeconds]);

  const showElapsed =
    !hideElapsed && (startedAt != null || elapsedSeconds != null || sawWorking);
  const elapsedText = formatElapsed(elapsed);
  const activityWords = label ?? words;

  let headerLabel: ReactNode;
  let showSeparateElapsed = false;
  if (working) {
    headerLabel =
      activityWords ?? (headMode === "action" ? "Working" : "Thinking");
    // Elapsed sits outside the shimmering words so the sweep does not
    // run over the ticking numbers.
    showSeparateElapsed = showElapsed;
  } else if (status === "ready") {
    // Folded summary: how long it took, whatever the activity words were.
    headerLabel = showElapsed
      ? headMode === "action"
        ? `Finished in ${elapsedText}`
        : `Thought for ${elapsedText}`
      : headMode === "action"
        ? "Finished"
        : "Thought";
  } else {
    headerLabel =
      activityWords ?? (headMode === "action" ? "Failed" : "Thinking failed");
    showSeparateElapsed = showElapsed;
  }

  const toggle = () => {
    userToggled.current = true;
    const next = !expanded;
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const headerContent = (
    <>
      <StatusGlyph status={status} mark={mark} size={size} />
      <span
        data-slot="thinking-state-label"
        className={cn(
          "min-w-0 truncate",
          working
            ? [
                // Shimmer sweep across the words; static under reduced motion.
                "animate-[pixoui-thinking-shimmer_1.6s_linear_infinite] bg-[linear-gradient(100deg,var(--pixoui-text-muted)_35%,var(--pixoui-foreground)_50%,var(--pixoui-text-muted)_65%)] bg-[length:220%_100%] bg-clip-text text-transparent",
                "motion-reduce:animate-none motion-reduce:bg-none motion-reduce:text-[var(--pixoui-text-secondary)]",
              ]
            : status === "error"
              ? "text-[var(--pixoui-danger-strong)]"
              : "text-[var(--pixoui-text-secondary)]",
        )}
      >
        {headerLabel}
      </span>
      {showSeparateElapsed ? (
        <span
          data-slot="thinking-state-elapsed"
          aria-hidden="true"
          className="shrink-0 tabular-nums text-[var(--pixoui-text-muted)]"
        >
          {elapsedText}
        </span>
      ) : null}
      {flag ? (
        <span
          data-slot="thinking-state-flag"
          className={cn(
            "inline-flex shrink-0 items-center gap-1",
            status === "error"
              ? "text-[var(--pixoui-danger-strong)]"
              : "text-[var(--pixoui-warning-strong)]",
          )}
        >
          <FlagIcon className="size-[var(--pixoui-icon-sm)]" />
          {flag}
        </span>
      ) : null}
      {children != null ? (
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
    "flex w-full items-center gap-2 text-left",
    "font-[family-name:var(--pixoui-font-sans)] font-[var(--pixoui-weight-medium)]",
    size === "md"
      ? "text-[length:var(--pixoui-text-subheading)] leading-[var(--pixoui-leading-subheading)]"
      : "text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
  );

  return (
    <div
      data-slot="thinking-state"
      data-status={status}
      data-open={expanded || undefined}
      className={cn("flex w-full flex-col", className)}
    >
      {/* Keyframes live with the component so no global CSS edit is needed. */}
      <style>
        {
          "@keyframes pixoui-thinking-shimmer{from{background-position:120% 0}to{background-position:-120% 0}}@media (prefers-reduced-motion:reduce){[data-slot=thinking-state-label]{animation:none}}"
        }
      </style>
      <span
        data-slot="thinking-state-status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {statusAnnouncement[status]}
      </span>
      {children != null ? (
        <button
          type="button"
          id={headerId}
          data-slot="thinking-state-header"
          aria-expanded={expanded}
          aria-controls={`pixoui-thinking-detail-${detailId}`}
          onClick={toggle}
          className={cn(
            headerClassName,
            "cursor-pointer rounded-[var(--pixoui-radius-row)] py-1",
            "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
          )}
        >
          {headerContent}
        </button>
      ) : (
        <div data-slot="thinking-state-header" className={headerClassName}>
          {headerContent}
        </div>
      )}
      {children != null ? (
        // biome-ignore lint/a11y/useSemanticElements: labelled region for the collapsible step list; <section> would need the same labelling
        <div
          id={`pixoui-thinking-detail-${detailId}`}
          data-slot="thinking-state-detail"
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
            <div
              className={cn(
                "mt-1.5 ml-[7px] border-l border-[var(--pixoui-border)] pl-4",
                "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
                "whitespace-pre-wrap break-words text-[var(--pixoui-text-secondary)]",
              )}
            >
              {children}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
