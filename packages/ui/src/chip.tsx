"use client";

import type { ReactNode } from "react";
import { cn } from "./lib/cn";

export interface ChipProps {
  icon?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  /** When set, a close button is rendered and calls this. */
  onRemove?: () => void;
  /** Accessible name for the close button. Defaults to "Remove". */
  removeLabel?: string;
  /** Makes the chip body a button (e.g. for toggling). */
  onClick?: () => void;
  size?: "sm" | "md";
  className?: string;
  children: ReactNode;
}

/** Static/removable chip. For multi-select groups use ChipGroup. */
export function Chip({
  icon,
  selected = false,
  disabled = false,
  onRemove,
  removeLabel = "Remove",
  onClick,
  size = "md",
  className,
  children,
}: ChipProps) {
  const body = (
    <>
      {icon ? <span className="shrink-0 [&_svg]:size-3.5">{icon}</span> : null}
      <span className="min-w-0 truncate">{children}</span>
    </>
  );
  return (
    <span
      data-slot="chip"
      data-state={selected ? "selected" : "unselected"}
      data-disabled={disabled || undefined}
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 whitespace-nowrap select-none",
        "rounded-[var(--pixoui-radius-button)] ps-[var(--pixoui-chip-padding-x)]",
        onRemove ? "pe-1" : "pe-[var(--pixoui-chip-padding-x)]",
        size === "sm"
          ? "h-[var(--pixoui-control-sm)] text-[length:var(--pixoui-text-caption)]"
          : "h-[var(--pixoui-chip-height)] text-[length:var(--pixoui-text-body)]",
        "font-[family-name:var(--pixoui-font-sans)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]",
        "motion-safe:transition-[background-color,color,box-shadow] motion-safe:duration-[var(--pixoui-duration-hover-in)]",
        selected
          ? "bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-accent)]"
          : "bg-[var(--pixoui-surface)] text-[var(--pixoui-text-secondary)] shadow-[inset_0_0_0_1px_var(--pixoui-border)]",
        disabled && "opacity-[var(--pixoui-disabled-opacity)]",
        className,
      )}
    >
      {onClick ? (
        <button
          type="button"
          data-slot="chip-button"
          aria-pressed={selected}
          disabled={disabled}
          onClick={onClick}
          className="inline-flex min-w-0 cursor-pointer items-center gap-1.5 rounded-[var(--pixoui-radius-button)] focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)] disabled:cursor-not-allowed"
        >
          {body}
        </button>
      ) : (
        body
      )}
      {onRemove ? (
        <button
          type="button"
          data-slot="chip-remove"
          aria-label={removeLabel}
          disabled={disabled}
          onClick={onRemove}
          className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-current opacity-70 hover:bg-[var(--pixoui-fill-soft)] hover:opacity-100 focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)] disabled:cursor-not-allowed"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="size-3"
          >
            <path
              d="m4.5 4.5 7 7m0-7-7 7"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      ) : null}
    </span>
  );
}
