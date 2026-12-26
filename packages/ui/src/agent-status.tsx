"use client";

import { useEffect, useState } from "react";
import { cn } from "./lib/cn";
import { StatusDot, type StatusTone } from "./status-dot";

export type AgentState = "idle" | "working" | "waiting" | "error" | "done";

export interface AgentStatusProps {
  state: AgentState;
  /** Defaults per state: Idle / Working / Waiting / Error / Done. */
  label?: string;
  /**
   * When the current run started (epoch ms or Date). While working, the
   * elapsed clock ticks every second; the interval is cleaned up on
   * state change and unmount.
   */
  startedAt?: number | Date;
  /** Static elapsed seconds. Ignored when `startedAt` is given. */
  elapsedSeconds?: number;
  /** Show the elapsed clock when timing info is present. Default true. */
  showElapsed?: boolean;
  className?: string;
}

const stateMeta: Record<AgentState, { tone: StatusTone; label: string }> = {
  idle: { tone: "neutral", label: "Idle" },
  working: { tone: "accent", label: "Working" },
  waiting: { tone: "warning", label: "Waiting" },
  error: { tone: "danger", label: "Error" },
  done: { tone: "success", label: "Done" },
};

/** Seconds as `m:ss`, or `h:mm:ss` past an hour. */
export function formatElapsed(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;
  const padded = String(rest).padStart(2, "0");
  if (hours > 0)
    return `${hours}:${String(minutes).padStart(2, "0")}:${padded}`;
  return `${minutes}:${padded}`;
}

/**
 * One-line agent state with a status dot and optional elapsed clock.
 * The ticking clock is aria-hidden so role="status" does not announce
 * every second; state and label changes still announce.
 */
export function AgentStatus({
  state,
  label,
  startedAt,
  elapsedSeconds,
  showElapsed = true,
  className,
}: AgentStatusProps) {
  const startedMs =
    startedAt === undefined
      ? undefined
      : startedAt instanceof Date
        ? startedAt.getTime()
        : startedAt;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (state !== "working" || startedMs === undefined) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [state, startedMs]);

  const meta = stateMeta[state];
  const elapsed =
    startedMs !== undefined ? (now - startedMs) / 1000 : elapsedSeconds;
  const showClock = showElapsed && elapsed !== undefined;

  return (
    <span
      role="status"
      data-slot="agent-status"
      data-state={state}
      className={cn(
        "inline-flex items-center gap-2 font-[family-name:var(--pixoui-font-sans)]",
        "text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
        "text-[var(--pixoui-text-secondary)]",
        className,
      )}
    >
      <StatusDot tone={meta.tone} pulse={state === "working"} />
      <span
        data-slot="agent-status-label"
        className="font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]"
      >
        {label ?? meta.label}
      </span>
      {showClock ? (
        <span
          data-slot="agent-status-elapsed"
          aria-hidden="true"
          className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
        >
          {formatElapsed(elapsed)}
        </span>
      ) : null}
    </span>
  );
}
