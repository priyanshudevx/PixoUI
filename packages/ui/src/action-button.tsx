"use client";

import type { ReactNode } from "react";
import { Button, type ButtonProps } from "./button";
import { cn } from "./lib/cn";

export type ActionButtonState = "rest" | "pending" | "done" | "error";

/** Original cross glyph (own drawing, currentColor). */
function CrossIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface ActionButtonProps
  extends Omit<ButtonProps, "loading" | "loadingLabel" | "done" | "children"> {
  /** Current async state, owned by the consumer. */
  state?: ActionButtonState;
  /** Rest-state label. */
  children: ReactNode;
  /** Per-state label overrides. Defaults: pending "Working…", done "Done", error "Try again". */
  labels?: Partial<Record<ActionButtonState, ReactNode>>;
}

export function ActionButton({
  state = "rest",
  labels,
  children,
  icon,
  variant,
  className,
  ...props
}: ActionButtonProps) {
  const label =
    state === "rest"
      ? (labels?.rest ?? children)
      : state === "pending"
        ? (labels?.pending ?? "Working…")
        : state === "done"
          ? (labels?.done ?? "Done")
          : (labels?.error ?? "Try again");

  return (
    <Button
      {...props}
      variant={variant}
      data-slot="action-button"
      data-state={state}
      loading={state === "pending"}
      done={state === "done"}
      icon={state === "error" ? <CrossIcon /> : icon}
      reserveWidth
      className={cn(
        state === "error" &&
          (variant === "ghost" ||
            variant === "subtle" ||
            variant === "secondary") &&
          "text-[var(--pixoui-danger-strong)]",
        className,
      )}
    >
      <span aria-live="polite" aria-atomic="true">
        {label}
      </span>
    </Button>
  );
}
