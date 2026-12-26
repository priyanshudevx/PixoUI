"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { KeyboardEvent, ReactNode } from "react";
import { useRef, useState } from "react";
import { cn } from "./lib/cn";

const segmentedVariants = cva(
  [
    "inline-flex items-center gap-0.5 rounded-[var(--pixoui-radius-button)] p-0.5",
    "bg-[var(--pixoui-fill-soft)] font-[family-name:var(--pixoui-font-sans)]",
    "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-[var(--pixoui-disabled-opacity)]",
  ],
  {
    variants: {
      size: {
        sm: "[&_[data-slot=segmented-item]]:h-[calc(var(--pixoui-control-sm)-4px)] [&_[data-slot=segmented-item]]:px-2.5 [&_[data-slot=segmented-item]]:text-[length:var(--pixoui-text-caption)]",
        md: "[&_[data-slot=segmented-item]]:h-[calc(var(--pixoui-control-md)-4px)] [&_[data-slot=segmented-item]]:px-3",
        lg: "[&_[data-slot=segmented-item]]:h-[calc(var(--pixoui-control-lg)-4px)] [&_[data-slot=segmented-item]]:px-3.5",
      },
      block: {
        true: "flex w-full [&_[data-slot=segmented-item]]:flex-1",
        false: "",
      },
    },
    defaultVariants: { size: "md", block: false },
  },
);

export interface SegmentedOption {
  value: string;
  label: ReactNode;
  /** Optional count shown after the label. */
  count?: number;
  disabled?: boolean;
  icon?: ReactNode;
}

export interface SegmentedControlProps
  extends VariantProps<typeof segmentedVariants> {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  block?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
}

/**
 * Single-select segmented control with radiogroup semantics: one tab stop,
 * arrow keys move and select, Home/End jump to the ends.
 */
export function SegmentedControl({
  options,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  size,
  block,
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: SegmentedControlProps) {
  const firstEnabled = options.find((option) => !option.disabled)?.value;
  const [uncontrolled, setUncontrolled] = useState(
    defaultValue ?? firstEnabled,
  );
  const selected = value ?? uncontrolled;
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const select = (next: string) => {
    if (value === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  const enabledIndexes = options
    .map((option, index) => (option.disabled ? -1 : index))
    .filter((index) => index >= 0);

  const moveTo = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    select(option.value);
    itemRefs.current[index]?.focus();
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const position = enabledIndexes.indexOf(index);
    let target: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      target = enabledIndexes[(position + 1) % enabledIndexes.length];
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      target =
        enabledIndexes[
          (position - 1 + enabledIndexes.length) % enabledIndexes.length
        ];
    } else if (event.key === "Home") {
      target = enabledIndexes[0];
    } else if (event.key === "End") {
      target = enabledIndexes[enabledIndexes.length - 1];
    }
    if (target !== undefined) {
      event.preventDefault();
      moveTo(target);
    }
  };

  // Roving tabindex: the selected item (or first enabled) is the tab stop.
  const tabStopValue = options.some(
    (option) => option.value === selected && !option.disabled,
  )
    ? selected
    : firstEnabled;

  return (
    <div
      role="radiogroup"
      data-slot="segmented-control"
      data-size={size ?? "md"}
      data-disabled={disabled || undefined}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-disabled={disabled || undefined}
      className={cn(segmentedVariants({ size, block }), className)}
    >
      {options.map((option, index) => {
        const isSelected = option.value === selected;
        const isDisabled = disabled || option.disabled === true;
        return (
          // biome-ignore lint/a11y/useSemanticElements: radiogroup pattern needs a button per segment for roving tabindex
          <button
            key={option.value}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            type="button"
            role="radio"
            data-slot="segmented-item"
            data-state={isSelected ? "checked" : "unchecked"}
            aria-checked={isSelected}
            disabled={isDisabled}
            tabIndex={option.value === tabStopValue && !isDisabled ? 0 : -1}
            onClick={() => select(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap select-none",
              "rounded-[calc(var(--pixoui-radius-button)-2px)]",
              "text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]",
              "motion-safe:transition-[background-color,color,box-shadow] motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
              "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
              "disabled:cursor-not-allowed disabled:opacity-[var(--pixoui-disabled-opacity)]",
              "[&_svg]:size-[var(--pixoui-icon-sm)] [&_svg]:shrink-0",
              isSelected
                ? "bg-[var(--pixoui-surface)] text-[var(--pixoui-foreground)] shadow-[var(--pixoui-shadow-control)]"
                : "bg-transparent text-[var(--pixoui-text-secondary)] hover:text-[var(--pixoui-foreground)]",
            )}
          >
            {option.icon}
            {option.label}
            {option.count !== undefined ? (
              <span
                data-slot="segmented-count"
                className="text-[length:var(--pixoui-text-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export { segmentedVariants };
