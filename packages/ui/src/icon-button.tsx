"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import { ButtonSpinner } from "./button";
import { cn } from "./lib/cn";

const iconButtonVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center select-none",
    "rounded-[var(--pixoui-radius-button)]",
    "transition-[background-color,color,box-shadow,transform] duration-[var(--pixoui-duration-hover-in)] ease-[var(--pixoui-ease-out)]",
    "active:scale-[var(--pixoui-press-scale)] active:duration-[var(--pixoui-duration-press)]",
    "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
    "disabled:pointer-events-none disabled:opacity-[var(--pixoui-disabled-opacity)]",
    "aria-disabled:cursor-progress",
    "[&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--pixoui-accent)] text-[var(--pixoui-on-accent)] shadow-[var(--pixoui-shadow-control)] hover:bg-[color-mix(in_oklch,var(--pixoui-accent),black_8%)]",
        secondary:
          "bg-[var(--pixoui-surface)] text-[var(--pixoui-foreground)] shadow-[var(--pixoui-shadow-control)] hover:bg-[var(--pixoui-control-hover)]",
        subtle:
          "bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)] hover:bg-[color-mix(in_oklch,var(--pixoui-accent-subtle),var(--pixoui-accent)_10%)]",
        ghost:
          "bg-transparent text-[var(--pixoui-text-secondary)] hover:bg-[var(--pixoui-fill-soft)] hover:text-[var(--pixoui-foreground)]",
        destructive:
          "bg-[var(--pixoui-danger)] text-[var(--pixoui-on-danger)] shadow-[var(--pixoui-shadow-control)] hover:bg-[color-mix(in_oklch,var(--pixoui-danger),black_8%)]",
      },
      size: {
        xs: "size-[var(--pixoui-control-xs)] [&_svg]:size-[var(--pixoui-icon-sm)]",
        sm: "size-[var(--pixoui-control-sm)] [&_svg]:size-[var(--pixoui-icon-sm)]",
        md: "size-[var(--pixoui-control-md)] [&_svg]:size-[var(--pixoui-icon-md)]",
        lg: "size-[var(--pixoui-control-lg)] [&_svg]:size-[var(--pixoui-icon-md)]",
        xl: "size-[var(--pixoui-control-xl)] [&_svg]:size-[var(--pixoui-icon-lg)]",
      },
    },
    defaultVariants: { variant: "ghost", size: "md" },
  },
);

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label">,
    VariantProps<typeof iconButtonVariants> {
  /** Required: icon-only buttons must have an accessible name. */
  "aria-label": string;
  asChild?: boolean;
  /** Shows a spinner, sets aria-busy and ignores clicks (focus is kept). */
  loading?: boolean;
  children?: ReactNode;
}

export function IconButton({
  className,
  variant,
  size,
  asChild = false,
  type = "button",
  loading = false,
  disabled,
  onClick,
  children,
  ...props
}: IconButtonProps) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  const shared = {
    "data-slot": "icon-button",
    "data-loading": loading || undefined,
    "aria-busy": loading || undefined,
    "aria-disabled": loading || undefined,
    className: cn(iconButtonVariants({ variant, size }), className),
  } as const;

  if (asChild) {
    return (
      <Slot {...shared} onClick={handleClick} {...props}>
        {children}
      </Slot>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={handleClick}
      {...shared}
      {...props}
    >
      {loading ? <ButtonSpinner /> : children}
    </button>
  );
}

export { iconButtonVariants };
