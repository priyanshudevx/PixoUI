"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { useId, useState } from "react";
import { cn } from "./lib/cn";

const checkboxVariants = cva(
  [
    "peer inline-flex shrink-0 cursor-pointer items-center justify-center",
    "rounded-[calc(var(--pixoui-radius-control)/3)] bg-[var(--pixoui-field)] text-[var(--pixoui-on-accent)]",
    "shadow-[inset_0_0_0_1px_var(--pixoui-border-strong)]",
    "motion-safe:transition-[background-color,box-shadow] motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
    "hover:shadow-[inset_0_0_0_1px_var(--pixoui-accent)]",
    "data-[state=checked]:bg-[var(--pixoui-accent)] data-[state=checked]:shadow-none",
    "data-[state=indeterminate]:bg-[var(--pixoui-accent)] data-[state=indeterminate]:shadow-none",
    "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
    "disabled:cursor-not-allowed disabled:opacity-[var(--pixoui-disabled-opacity)]",
  ],
  {
    variants: {
      size: {
        md: "size-4 [&_svg]:size-3",
        lg: "size-5 [&_svg]:size-3.5",
      },
    },
    defaultVariants: { size: "md" },
  },
);

/** Original check glyph (own drawing, currentColor). */
function CheckGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
      <path
        d="M3.5 8.5 6.5 11.5 12.5 4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Original dash glyph for the indeterminate state. */
function DashGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
      <path
        d="M4 8h8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export type CheckboxCheckedState = boolean | "indeterminate" | "mixed";

export interface CheckboxProps
  extends Omit<
      ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
      "checked" | "defaultChecked" | "onCheckedChange"
    >,
    VariantProps<typeof checkboxVariants> {
  /** Controlled state. `"mixed"` is accepted as an alias of `"indeterminate"`. */
  checked?: CheckboxCheckedState;
  defaultChecked?: CheckboxCheckedState;
  onCheckedChange?: (checked: boolean | "indeterminate") => void;
}

function normalize(
  value: CheckboxCheckedState | undefined,
): boolean | "indeterminate" | undefined {
  return value === "mixed" ? "indeterminate" : value;
}

export function Checkbox({
  className,
  size,
  checked,
  defaultChecked,
  onCheckedChange,
  ...props
}: CheckboxProps) {
  // Mirror state internally so the glyph (check vs dash) always matches,
  // including uncontrolled indeterminate -> checked transitions.
  const [uncontrolled, setUncontrolled] = useState<boolean | "indeterminate">(
    normalize(defaultChecked) ?? false,
  );
  const current = checked !== undefined ? normalize(checked) : uncontrolled;
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      data-size={size ?? "md"}
      checked={current}
      onCheckedChange={(next) => {
        if (checked === undefined) setUncontrolled(next);
        onCheckedChange?.(next);
      }}
      className={cn(checkboxVariants({ size }), className)}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center"
      >
        {current === "indeterminate" ? <DashGlyph /> : <CheckGlyph />}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export interface CheckboxRowProps extends Omit<CheckboxProps, "children"> {
  label: ReactNode;
  description?: ReactNode;
  /** Classes for the row wrapper. */
  rowClassName?: string;
}

/** Checkbox with a label (and optional description) wired via htmlFor. */
export function CheckboxRow({
  label,
  description,
  rowClassName,
  id,
  disabled,
  ...props
}: CheckboxRowProps) {
  const generatedId = useId().replace(/:/g, "");
  const controlId = id ?? `pixoui-checkbox-${generatedId}`;
  const descriptionId = description
    ? `pixoui-checkbox-${generatedId}-description`
    : undefined;
  return (
    <div
      data-slot="checkbox-row"
      data-disabled={disabled || undefined}
      className={cn(
        "flex items-start gap-2.5 font-[family-name:var(--pixoui-font-sans)]",
        disabled && "opacity-[var(--pixoui-disabled-opacity)]",
        rowClassName,
      )}
    >
      <Checkbox
        id={controlId}
        disabled={disabled}
        aria-describedby={descriptionId}
        className="mt-0.5"
        {...props}
      />
      <div className="flex min-w-0 flex-col">
        <label
          htmlFor={controlId}
          className={cn(
            "text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]",
            disabled ? "cursor-not-allowed" : "cursor-pointer",
          )}
        >
          {label}
        </label>
        {description ? (
          <p
            id={descriptionId}
            className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]"
          >
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export { checkboxVariants };
