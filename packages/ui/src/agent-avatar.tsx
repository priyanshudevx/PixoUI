"use client";

import type { AgentState } from "./agent-status";
import { Avatar, type AvatarSize } from "./avatar";
import { cn } from "./lib/cn";
import type { StatusTone } from "./status-dot";

export interface AgentAvatarProps {
  /** Agent name: drives initials fallback and the accessible label. */
  name: string;
  src?: string;
  /** Same size scale as Avatar. */
  size?: AvatarSize;
  /**
   * Agent state: shows a status dot, plus an animated pulse ring while
   * working (static ring under prefers-reduced-motion). Omit for a
   * plain avatar.
   */
  state?: AgentState;
  /** Accessible status text. Defaults per state, e.g. "Working". */
  statusLabel?: string;
  className?: string;
}

const stateMeta: Record<AgentState, { tone: StatusTone; label: string }> = {
  idle: { tone: "neutral", label: "Idle" },
  working: { tone: "accent", label: "Working" },
  waiting: { tone: "warning", label: "Waiting" },
  error: { tone: "danger", label: "Error" },
  done: { tone: "success", label: "Done" },
};

/** Avatar for an agent, with state ring/dot layered over the base Avatar. */
export function AgentAvatar({
  name,
  src,
  size = "md",
  state,
  statusLabel,
  className,
}: AgentAvatarProps) {
  const meta = state ? stateMeta[state] : undefined;
  return (
    <span
      data-slot="agent-avatar"
      data-state={state}
      data-size={size}
      className={cn("relative inline-flex shrink-0 rounded-full", className)}
    >
      {state === "working" ? (
        <>
          <span
            data-slot="agent-avatar-pulse"
            aria-hidden="true"
            className="absolute inset-0 animate-ping rounded-full shadow-[0_0_0_2px_var(--pixoui-accent)] opacity-50 motion-reduce:animate-none"
          />
          <span
            data-slot="agent-avatar-ring"
            aria-hidden="true"
            className="absolute inset-0 rounded-full shadow-[0_0_0_2px_var(--pixoui-accent)]"
          />
        </>
      ) : null}
      <Avatar
        name={name}
        src={src}
        size={size}
        status={meta?.tone}
        statusLabel={meta ? (statusLabel ?? meta.label) : undefined}
      />
    </span>
  );
}
