"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { cn } from "./lib/cn";

export interface ChipGroupOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  icon?: ReactNode;
}

export interface ChipGroupProps {
  options: ChipGroupOption[];
  /** Selected values (controlled). */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  size?: "sm" | "md";
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
}

/** Multi-select toggle chips; each chip is a button with aria-pressed.
 * Selected chips use the accent tint (same treatment as Chip), not a
 * solid fill. The ::before layer extends the touch area to 44px tall
 * without changing the visual height. */
export function ChipGroup({
  options,
  value,
  defaultValue = [],
  onValueChange,
  disabled = false,
  size = "md",
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: ChipGroupProps) {
  const [uncontrolled, setUncontrolled] = useState<string[]>(defaultValue);
  const selected = value ?? uncontrolled;

  const toggle = (optionValue: string) => {
    const next = selected.includes(optionValue)
      ? selected.filter((item) => item !== optionValue)
      : [...selected, optionValue];
    if (value === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: a labelled group of toggle buttons, not a form fieldset
    <div
      role="group"
      data-slot="chip-group"
      data-size={size}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "flex flex-wrap items-center gap-1.5 font-[family-name:var(--pixoui-font-sans)]",
        className,
      )}
    >
      {options.map((option) => {
        const isSelected = selected.includes(option.value);
        const isDisabled = disabled || option.disabled === true;
        return (
          <button
            key={option.value}
            type="button"
            data-slot="chip-group-item"
            data-state={isSelected ? "selected" : "unselected"}
            aria-pressed={isSelected}
            disabled={isDisabled}
            onClick={() => toggle(option.value)}
            className={cn(
              "relative inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap select-none",
              "before:absolute before:inset-x-0 before:content-['']",
              "rounded-[var(--pixoui-radius-button)] px-[var(--pixoui-chip-padding-x)]",
              size === "sm"
                ? "h-[var(--pixoui-control-sm)] text-[length:var(--pixoui-text-caption)] before:-inset-y-2"
                : "h-[var(--pixoui-chip-height)] text-[length:var(--pixoui-text-body)] before:-inset-y-[7px]",
              "leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]",
              "motion-safe:transition-[background-color,color,box-shadow] motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
              "active:scale-[var(--pixoui-press-scale)] motion-reduce:active:scale-100",
              "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
              "disabled:cursor-not-allowed disabled:opacity-[var(--pixoui-disabled-opacity)]",
              "[&_svg]:size-[var(--pixoui-icon-sm)] [&_svg]:shrink-0",
              isSelected
                ? "bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-accent)] hover:bg-[color-mix(in_oklch,var(--pixoui-accent-subtle),var(--pixoui-accent)_12%)]"
                : "bg-[var(--pixoui-surface)] text-[var(--pixoui-text-secondary)] shadow-[inset_0_0_0_1px_var(--pixoui-border)] hover:bg-[var(--pixoui-control-hover)] hover:text-[var(--pixoui-foreground)]",
            )}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
