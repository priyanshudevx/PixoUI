"use client";

import type { ReactNode } from "react";
import { Button, type ButtonProps } from "./button";
import { ButtonGroup } from "./button-group";
import { IconButton } from "./icon-button";
import { cn } from "./lib/cn";

/** Original chevron glyph (own drawing, currentColor). */
function ChevronDownIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M6 9.5 12 15.5 18 9.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface SplitButtonProps
  extends Omit<
    ButtonProps,
    "asChild" | "iconEnd" | "onClick" | "children" | "type"
  > {
  children: ReactNode;
  /** Main action click. */
  onClick?: ButtonProps["onClick"];
  /**
   * Chevron segment click. Placeholder callback: the Dropdown menu that
   * will open from here arrives in Batch 2; until then the consumer decides
   * what onMenuClick does.
   */
  onMenuClick?: () => void;
  /** Whether the (future Batch 2) menu is open; reflected as aria-expanded. */
  menuExpanded?: boolean;
  /** Accessible name for the chevron segment. */
  menuLabel?: string;
  /** Class for the outer group wrapper. */
  groupClassName?: string;
}

export function SplitButton({
  children,
  onClick,
  onMenuClick,
  menuExpanded = false,
  menuLabel = "More actions",
  variant = "primary",
  size = "md",
  block,
  loading,
  disabled,
  className,
  groupClassName,
  icon,
  ...props
}: SplitButtonProps) {
  return (
    <ButtonGroup
      data-slot="split-button"
      className={cn(block && "flex w-full", groupClassName)}
    >
      <Button
        {...props}
        variant={variant}
        size={size}
        icon={icon}
        loading={loading}
        disabled={disabled}
        onClick={onClick}
        className={cn(block && "flex-1", className)}
      >
        {children}
      </Button>
      <IconButton
        aria-label={menuLabel}
        aria-haspopup="menu"
        aria-expanded={menuExpanded}
        variant={variant}
        size={size}
        disabled={disabled || loading}
        onClick={() => onMenuClick?.()}
      >
        <ChevronDownIcon />
      </IconButton>
    </ButtonGroup>
  );
}
