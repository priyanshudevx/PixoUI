"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import { cn } from "./lib/cn";

/**
 * Visuals live in the foundation stylesheet (.pixoui-btn + data-variant /
 * data-size), so every member of the button family renders identically.
 * Variants: primary (one per surface), secondary (white with a border, the
 * default), secondary-2 (no fill until hover), danger, danger-quiet, soft
 * and link. The old names still work: ghost/tertiary render secondary-2,
 * subtle renders soft, destructive renders danger.
 */
const buttonVariants = cva("pixoui-btn", {
  variants: {
    variant: {
      primary: "",
      secondary: "",
      "secondary-2": "",
      danger: "",
      "danger-quiet": "",
      soft: "",
      link: "",
      ghost: "",
      tertiary: "",
      subtle: "",
      destructive: "",
    },
    size: { xs: "", sm: "", md: "", lg: "", xl: "" },
    block: { true: "", false: "" },
  },
  defaultVariants: { variant: "secondary", size: "md", block: false },
});

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "secondary-2"
  | "danger"
  | "danger-quiet"
  | "soft"
  | "link"
  | "ghost"
  | "tertiary"
  | "subtle"
  | "destructive";

export type ButtonSize = "xs" | "sm" | "md" | "lg" | "xl";

/** Resolve legacy variant names to the canonical seven. */
export function resolveButtonVariant(
  variant: ButtonVariant | null | undefined,
): Exclude<ButtonVariant, "ghost" | "tertiary" | "subtle" | "destructive"> {
  switch (variant) {
    case "ghost":
    case "tertiary":
      return "secondary-2";
    case "subtle":
      return "soft";
    case "destructive":
      return "danger";
    case null:
    case undefined:
      return "secondary";
    default:
      return variant;
  }
}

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
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color">,
    Omit<VariantProps<typeof buttonVariants>, "variant" | "size"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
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
  /** Success state: leading slot becomes a check that draws in green. */
  done?: boolean;
  /** Count shown at the end of the label, e.g. badge={4}. */
  badge?: ReactNode;
  /** Keyboard shortcut keys shown at the end, e.g. shortcut={["⌘", "K"]}. */
  shortcut?: string[];
  /**
   * Reserve the leading-slot width even when no icon is given, so switching
   * to loading/done does not shift the label.
   */
  reserveWidth?: boolean;
}

export function Button({
  className,
  variant,
  size = "md",
  block = false,
  asChild = false,
  type = "button",
  loading = false,
  loadingLabel,
  icon,
  iconEnd,
  done = false,
  badge,
  shortcut,
  reserveWidth = false,
  disabled,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const resolvedVariant = resolveButtonVariant(variant);
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  const shared = {
    "data-slot": "button",
    "data-variant": resolvedVariant,
    "data-size": size,
    "data-block": block || undefined,
    "data-lead": icon || loading || done ? true : undefined,
    "data-trail": iconEnd ? true : undefined,
    "data-loading": loading || undefined,
    "data-done": done || undefined,
    "aria-busy": loading || undefined,
    "aria-disabled": loading || undefined,
    className: cn(
      buttonVariants({ variant: resolvedVariant, size, block }),
      className,
    ),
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
          <span aria-hidden="true" className="size-[var(--btn-ic)] shrink-0" />
        ) : null)}
      <span className="pixoui-btn-label">
        {loading && loadingLabel !== undefined ? loadingLabel : children}
      </span>
      {iconEnd}
      {badge !== undefined && badge !== null ? (
        <span className="pixoui-btn-badge">{badge}</span>
      ) : null}
      {shortcut && shortcut.length > 0 ? (
        <span className="pixoui-btn-kbd" aria-hidden="true">
          {shortcut.map((key) => (
            <span key={key}>{key}</span>
          ))}
        </span>
      ) : null}
    </button>
  );
}

export { buttonVariants };
