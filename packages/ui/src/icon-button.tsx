"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import {
  type ButtonSize,
  ButtonSpinner,
  type ButtonVariant,
  resolveButtonVariant,
} from "./button";
import { cn } from "./lib/cn";

/**
 * Square icon-only button. Shares the .pixoui-btn visual system with Button
 * (data-variant / data-size / data-icon-only), so lively and quiet match.
 */
const iconButtonVariants = cva("pixoui-btn", {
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
  },
  defaultVariants: { variant: "secondary-2", size: "md" },
});

export interface IconButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "color">,
    Omit<VariantProps<typeof iconButtonVariants>, "variant" | "size"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Required: icon-only buttons must have an accessible name. */
  "aria-label": string;
  asChild?: boolean;
  /** Shows a spinner, sets aria-busy and ignores clicks (focus is kept). */
  loading?: boolean;
  children?: ReactNode;
}

export function IconButton({
  className,
  variant = "secondary-2",
  size = "md",
  asChild = false,
  type = "button",
  loading = false,
  disabled,
  onClick,
  children,
  ...props
}: IconButtonProps) {
  const resolvedVariant = resolveButtonVariant(variant);
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  const shared = {
    "data-slot": "icon-button",
    "data-variant": resolvedVariant,
    "data-size": size,
    "data-icon-only": true,
    "data-loading": loading || undefined,
    "aria-busy": loading || undefined,
    "aria-disabled": loading || undefined,
    className: cn(
      iconButtonVariants({ variant: resolvedVariant, size }),
      className,
    ),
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
