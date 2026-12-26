"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import { cn } from "./lib/cn";

const buttonVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap select-none",
    "rounded-[var(--pixoui-radius-button)] font-[family-name:var(--pixoui-font-sans)]",
    "text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]",
    "transition-[background-color,color,box-shadow,transform] duration-[var(--pixoui-duration-hover-in)] ease-[var(--pixoui-ease-out)]",
    "active:scale-[var(--pixoui-press-scale)] active:duration-[var(--pixoui-duration-press)]",
    "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
    "disabled:pointer-events-none disabled:opacity-[var(--pixoui-disabled-opacity)]",
    "aria-disabled:cursor-progress",
    "[&_svg]:size-[var(--pixoui-icon-md)] [&_svg]:shrink-0",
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
        xs: "h-[var(--pixoui-control-xs)] px-2.5 text-[length:var(--pixoui-text-caption)] [&_svg]:size-[var(--pixoui-icon-sm)]",
        sm: "h-[var(--pixoui-control-sm)] px-3",
        md: "h-[var(--pixoui-control-md)] px-3.5",
        lg: "h-[var(--pixoui-control-lg)] px-4",
        xl: "h-[var(--pixoui-control-xl)] px-5 [&_svg]:size-[var(--pixoui-icon-lg)]",
      },
      block: {
        true: "w-full",
        false: "",
      },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  },
);

/** Original spinner glyph (own drawing, currentColor). Holds still under reduced motion. */
export function ButtonSpinner({ className }: { className?: string }) {
  return (
    <svg
      data-slot="button-spinner"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={cn(
        "animate-spin [animation-duration:var(--pixoui-duration-spin)] motion-reduce:animate-none",
        className,
      )}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2.5"
        opacity="0.25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Original check glyph (own drawing, currentColor). */
export function ButtonCheckIcon({ className }: { className?: string }) {
  return (
    <svg
      data-slot="button-check"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M4.5 12.5 9.5 17.5 19.5 6.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Shows a spinner, sets aria-busy and ignores clicks (focus is kept). */
  loading?: boolean;
  /** Label shown while loading. Defaults to the normal children. */
  loadingLabel?: ReactNode;
  /** Leading icon slot. Replaced by the spinner while loading, check when done. */
  icon?: ReactNode;
  /** Trailing icon slot. */
  iconEnd?: ReactNode;
  /** Full-width button. */
  block?: boolean;
  /** Success state: leading slot becomes a check. */
  done?: boolean;
  /**
   * Reserve the leading-slot width even when no icon is given, so switching
   * to loading/done does not shift the label.
   */
  reserveWidth?: boolean;
}

export function Button({
  className,
  variant,
  size,
  block,
  asChild = false,
  type = "button",
  loading = false,
  loadingLabel,
  icon,
  iconEnd,
  done = false,
  reserveWidth = false,
  disabled,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  const shared = {
    "data-slot": "button",
    "data-loading": loading || undefined,
    "data-done": done || undefined,
    "aria-busy": loading || undefined,
    "aria-disabled": loading || undefined,
    className: cn(buttonVariants({ variant, size, block }), className),
  } as const;

  if (asChild) {
    // Slot mode: child owns its content; icon/loading slots are not injected.
    return (
      <Slot {...shared} onClick={handleClick} {...props}>
        {children}
      </Slot>
    );
  }

  const leading = loading ? (
    <ButtonSpinner />
  ) : done ? (
    <ButtonCheckIcon />
  ) : (
    icon
  );

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={handleClick}
      {...shared}
      {...props}
    >
      {leading ??
        (reserveWidth ? (
          <span
            aria-hidden="true"
            className="size-[var(--pixoui-icon-md)] shrink-0"
          />
        ) : null)}
      {loading && loadingLabel !== undefined ? loadingLabel : children}
      {iconEnd}
    </button>
  );
}

export { buttonVariants };
