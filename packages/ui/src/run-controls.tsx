"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { formatElapsed } from "./agent-status";
import { Button } from "./button";
import { IconButton } from "./icon-button";
import { cn } from "./lib/cn";
import { StatusDot, type StatusTone } from "./status-dot";

export type RunControlState =
  "running" | "paused" | "stopped" | "done" | "error";

export interface RunControlsProps {
  state: RunControlState;
  /** Overrides the default state wording (Running / Paused / …). */
  stateLabel?: ReactNode;
  onPause?: () => void;
  onResume?: () => void;
  onStop?: () => void;
  onRestart?: () => void;
  /**
   * Stopping asks first: the controls swap to an inline
   * "Stop this run?" confirm (Escape or Keep running cancels).
   * Defaults to true; set false for an immediate stop.
   */
  confirmStop?: boolean;
  /** Inline confirm auto-cancels after this many ms. Defaults to 6000. */
  confirmTimeout?: number;
  /**
   * When the run started (epoch ms or Date). While running, the elapsed
   * clock ticks every second; the interval is cleaned up on state
   * change and unmount.
   */
  startedAt?: number | Date;
  /** Static elapsed seconds. Ignored when `startedAt` is given. */
  elapsedSeconds?: number;
  /** Show the elapsed clock when timing info is present. Default true. */
  showElapsed?: boolean;
  /** Icon-only buttons with the state line kept. Default false. */
  compact?: boolean;
  /** Disables every control (e.g. while a command is in flight). */
  disabled?: boolean;
  pauseLabel?: string;
  resumeLabel?: string;
  stopLabel?: string;
  restartLabel?: string;
  "aria-label"?: string;
  className?: string;
}

const stateMeta: Record<RunControlState, { tone: StatusTone; label: string }> =
  {
    running: { tone: "accent", label: "Running" },
    paused: { tone: "warning", label: "Paused" },
    stopped: { tone: "neutral", label: "Stopped" },
    done: { tone: "success", label: "Done" },
    error: { tone: "danger", label: "Error" },
  };

/** Original pause glyph (own drawing, currentColor). */
function PauseGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <rect
        x="6.5"
        y="5"
        width="3.6"
        height="14"
        rx="1.4"
        fill="currentColor"
      />
      <rect
        x="13.9"
        y="5"
        width="3.6"
        height="14"
        rx="1.4"
        fill="currentColor"
      />
    </svg>
  );
}

/** Original play glyph (own drawing, currentColor). */
function PlayGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M8 5.5v13c0 .8.9 1.3 1.6.9l10-6.5c.6-.4.6-1.4 0-1.8l-10-6.5c-.7-.4-1.6.1-1.6.9Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Original stop glyph (own drawing, currentColor). */
function StopGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" />
    </svg>
  );
}

/** Original restart glyph (own drawing, currentColor): open arc + arrowhead. */
function RestartGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M19.75 3.75v4h-4"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Transport controls for one agent run. Buttons stay mounted across
 * states (stable layout) and enable/disable by state: pause only while
 * running, resume only while paused, stop while running or paused,
 * restart once paused or finished. A button renders only when its
 * callback is provided.
 */
export function RunControls({
  state,
  stateLabel,
  onPause,
  onResume,
  onStop,
  onRestart,
  confirmStop = true,
  confirmTimeout = 6000,
  startedAt,
  elapsedSeconds,
  showElapsed = true,
  compact = false,
  disabled = false,
  pauseLabel = "Pause",
  resumeLabel = "Resume",
  stopLabel = "Stop",
  restartLabel = "Restart",
  "aria-label": ariaLabel = "Run controls",
  className,
}: RunControlsProps) {
  const [confirming, setConfirming] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const rootRef = useRef<HTMLDivElement>(null);
  const wasConfirming = useRef(false);
  const suppressFocusReturn = useRef(false);

  const startedMs =
    startedAt === undefined
      ? undefined
      : startedAt instanceof Date
        ? startedAt.getTime()
        : startedAt;

  useEffect(() => {
    if (state !== "running" || startedMs === undefined) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [state, startedMs]);

  // A state change (or global disable) abandons a pending stop confirm.
  const resetKey = `${state}:${disabled}`;
  const [lastResetKey, setLastResetKey] = useState(resetKey);
  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    setConfirming(false);
  }

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), confirmTimeout);
    return () => clearTimeout(timer);
  }, [confirming, confirmTimeout]);

  // Move focus into the confirm, and back to Stop when it cancels.
  useEffect(() => {
    const slot = confirming ? "run-controls-keep" : "run-controls-stop";
    if (confirming || (wasConfirming.current && !suppressFocusReturn.current)) {
      rootRef.current
        ?.querySelector<HTMLButtonElement>(`[data-slot="${slot}"]`)
        ?.focus();
    }
    wasConfirming.current = confirming;
    suppressFocusReturn.current = false;
  }, [confirming]);

  const meta = stateMeta[state];
  const elapsed =
    startedMs !== undefined ? (now - startedMs) / 1000 : elapsedSeconds;
  const showClock = showElapsed && elapsed !== undefined;

  const canPause = state === "running";
  const canResume = state === "paused";
  const canStop = state === "running" || state === "paused";
  const canRestart = state !== "running";

  const requestStop = () => {
    if (confirmStop) setConfirming(true);
    else onStop?.();
  };
  const confirmStopNow = () => {
    // The stop button disables once stopped; do not chase focus to it.
    suppressFocusReturn.current = true;
    setConfirming(false);
    onStop?.();
  };

  const size = compact ? "sm" : "md";

  const control = (
    action: "pause" | "resume" | "stop" | "restart",
    label: string,
    glyph: ReactNode,
    enabled: boolean,
    onClick: () => void,
    variant: "secondary" | "ghost" | "destructive" = "secondary",
  ) => {
    if (compact) {
      return (
        <IconButton
          key={action}
          variant={variant === "destructive" ? "destructive" : "ghost"}
          size="sm"
          data-slot={`run-controls-${action}`}
          aria-label={label}
          disabled={disabled || !enabled}
          onClick={onClick}
        >
          {glyph}
        </IconButton>
      );
    }
    return (
      <Button
        key={action}
        variant={variant}
        size={size}
        icon={glyph}
        data-slot={`run-controls-${action}`}
        disabled={disabled || !enabled}
        onClick={onClick}
      >
        {label}
      </Button>
    );
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: labelled run-controls group, not a form fieldset
    <div
      role="group"
      data-slot="run-controls"
      data-state={state}
      data-compact={compact || undefined}
      aria-label={ariaLabel}
      ref={rootRef}
      onKeyDown={(event) => {
        if (confirming && event.key === "Escape") {
          event.preventDefault();
          setConfirming(false);
        }
      }}
      className={cn(
        "inline-flex flex-wrap items-center gap-2 font-[family-name:var(--pixoui-font-sans)]",
        className,
      )}
    >
      <span
        data-slot="run-controls-status"
        role="status"
        className="inline-flex items-center gap-2 pe-1 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]"
      >
        <StatusDot tone={meta.tone} pulse={state === "running"} />
        <span className="font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]">
          {stateLabel ?? meta.label}
        </span>
        {showClock ? (
          <span
            data-slot="run-controls-elapsed"
            aria-hidden="true"
            className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
          >
            {formatElapsed(elapsed)}
          </span>
        ) : null}
      </span>

      {confirming ? (
        <span
          data-slot="run-controls-confirm"
          className="inline-flex flex-wrap items-center gap-2"
        >
          <span className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-text-secondary)]">
            Stop this run?
          </span>
          <Button
            variant="ghost"
            size={size}
            data-slot="run-controls-keep"
            onClick={() => setConfirming(false)}
          >
            Keep running
          </Button>
          <Button
            variant="destructive"
            size={size}
            icon={<StopGlyph />}
            data-slot="run-controls-confirm-stop"
            onClick={confirmStopNow}
          >
            {stopLabel} run
          </Button>
        </span>
      ) : (
        <>
          {onPause
            ? control("pause", pauseLabel, <PauseGlyph />, canPause, onPause)
            : null}
          {onResume
            ? control("resume", resumeLabel, <PlayGlyph />, canResume, onResume)
            : null}
          {onStop
            ? control(
                "stop",
                stopLabel,
                <StopGlyph />,
                canStop,
                requestStop,
                "destructive",
              )
            : null}
          {onRestart
            ? control(
                "restart",
                restartLabel,
                <RestartGlyph />,
                canRestart,
                onRestart,
                "ghost",
              )
            : null}
        </>
      )}
    </div>
  );
}
