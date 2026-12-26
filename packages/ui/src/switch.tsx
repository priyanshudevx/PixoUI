"use client";

import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { useId } from "react";
import { cn } from "./lib/cn";

const switchVariants = cva(
  [
    "peer inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5",
    "bg-[var(--pixoui-fill-soft)] shadow-[inset_0_0_0_1px_var(--pixoui-border)]",
    "motion-safe:transition-[background-color,box-shadow] motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
    "data-[state=checked]:bg-[var(--pixoui-accent)] data-[state=checked]:shadow-none",
    "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
    "disabled:cursor-not-allowed disabled:opacity-[var(--pixoui-disabled-opacity)]",
    "[&_[data-slot=switch-thumb]]:pointer-events-none [&_[data-slot=switch-thumb]]:block [&_[data-slot=switch-thumb]]:rounded-full",
    "[&_[data-slot=switch-thumb]]:bg-[var(--pixoui-surface)] [&_[data-slot=switch-thumb]]:shadow-[var(--pixoui-shadow-control)]",
    "motion-safe:[&_[data-slot=switch-thumb]]:transition-transform motion-safe:[&_[data-slot=switch-thumb]]:duration-[var(--pixoui-duration-pop)] motion-safe:[&_[data-slot=switch-thumb]]:ease-[var(--pixoui-ease-out)]",
  ],
  {
    variants: {
      size: {
        md: "h-5 w-9 [&_[data-slot=switch-thumb]]:size-4 [&_[data-slot=switch-thumb][data-state=checked]]:translate-x-4",
        lg: "h-6 w-11 [&_[data-slot=switch-thumb]]:size-5 [&_[data-slot=switch-thumb][data-state=checked]]:translate-x-5",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface SwitchProps
  extends ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>,
    VariantProps<typeof switchVariants> {}

export function Switch({ className, size, ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size ?? "md"}
      className={cn(switchVariants({ size }), className)}
      {...props}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" />
    </SwitchPrimitive.Root>
  );
}

export interface SwitchRowProps extends Omit<SwitchProps, "children"> {
  label: ReactNode;
  description?: ReactNode;
  /** Put the switch after the text instead of before it. */
  trailing?: boolean;
  rowClassName?: string;
}

/** Switch with a label (and optional description) wired via htmlFor. */
export function SwitchRow({
  label,
  description,
  trailing = false,
  rowClassName,
  id,
  disabled,
  ...props
}: SwitchRowProps) {
  const generatedId = useId().replace(/:/g, "");
  const controlId = id ?? `pixoui-switch-${generatedId}`;
  const descriptionId = description
    ? `pixoui-switch-${generatedId}-description`
    : undefined;
  const control = (
    <Switch
      id={controlId}
      disabled={disabled}
      aria-describedby={descriptionId}
      className={trailing ? undefined : "mt-0.5"}
      {...props}
    />
  );
  const text = (
    <div className="flex min-w-0 flex-1 flex-col">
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
  );
  return (
    <div
      data-slot="switch-row"
      data-disabled={disabled || undefined}
      className={cn(
        "flex items-start gap-2.5 font-[family-name:var(--pixoui-font-sans)]",
        disabled && "opacity-[var(--pixoui-disabled-opacity)]",
        rowClassName,
      )}
    >
      {trailing ? (
        <>
          {text}
          {control}
        </>
      ) : (
        <>
          {control}
          {text}
        </>
      )}
    </div>
  );
}

export { switchVariants };
