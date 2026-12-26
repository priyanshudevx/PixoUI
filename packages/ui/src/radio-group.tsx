"use client";

import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { useId } from "react";
import { cn } from "./lib/cn";

const radioItemVariants = cva(
  [
    "peer inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full",
    "bg-[var(--pixoui-field)] text-[var(--pixoui-accent)]",
    "shadow-[inset_0_0_0_1px_var(--pixoui-border-strong)]",
    "motion-safe:transition-[box-shadow] motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
    "hover:shadow-[inset_0_0_0_1px_var(--pixoui-accent)]",
    "data-[state=checked]:shadow-[inset_0_0_0_1px_var(--pixoui-accent)]",
    "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
    "disabled:cursor-not-allowed disabled:opacity-[var(--pixoui-disabled-opacity)]",
  ],
  {
    variants: {
      size: {
        md: "size-4 [&_[data-slot=radio-dot]]:size-2",
        lg: "size-5 [&_[data-slot=radio-dot]]:size-2.5",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface RadioGroupItemProps
  extends ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>,
    VariantProps<typeof radioItemVariants> {}

export function RadioGroupItem({
  className,
  size,
  ...props
}: RadioGroupItemProps) {
  return (
    <RadioGroupPrimitive.Item
      data-slot="radio-group-item"
      data-size={size ?? "md"}
      className={cn(radioItemVariants({ size }), className)}
      {...props}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-indicator"
        className="flex items-center justify-center"
      >
        <span
          data-slot="radio-dot"
          className="rounded-full bg-current"
          aria-hidden="true"
        />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}

export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps
  extends Omit<
    ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>,
    "children"
  > {
  /** Data-driven options. Omit and pass children for full composition. */
  options?: RadioOption[];
  size?: "md" | "lg";
  children?: ReactNode;
}

export function RadioGroup({
  className,
  options,
  size = "md",
  orientation = "vertical",
  children,
  ...props
}: RadioGroupProps) {
  const baseId = useId().replace(/:/g, "");
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-group"
      orientation={orientation}
      className={cn(
        "flex font-[family-name:var(--pixoui-font-sans)]",
        orientation === "horizontal"
          ? "flex-row flex-wrap gap-x-5 gap-y-2"
          : "flex-col gap-2.5",
        className,
      )}
      {...props}
    >
      {options
        ? options.map((option, index) => {
            const itemId = `pixoui-radio-${baseId}-${index}`;
            const descriptionId = option.description
              ? `${itemId}-description`
              : undefined;
            return (
              <div
                key={option.value}
                data-slot="radio-option"
                data-disabled={option.disabled || undefined}
                className={cn(
                  "flex items-start gap-2.5",
                  option.disabled && "opacity-[var(--pixoui-disabled-opacity)]",
                )}
              >
                <RadioGroupItem
                  id={itemId}
                  value={option.value}
                  size={size}
                  disabled={option.disabled}
                  aria-describedby={descriptionId}
                  className="mt-0.5"
                />
                <div className="flex min-w-0 flex-col">
                  <label
                    htmlFor={itemId}
                    className={cn(
                      "text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]",
                      option.disabled ? "cursor-not-allowed" : "cursor-pointer",
                    )}
                  >
                    {option.label}
                  </label>
                  {option.description ? (
                    <p
                      id={descriptionId}
                      className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]"
                    >
                      {option.description}
                    </p>
                  ) : null}
                </div>
              </div>
            );
          })
        : children}
    </RadioGroupPrimitive.Root>
  );
}

export { radioItemVariants };
