"use client";

import type { ReactNode } from "react";
import { Button, type ButtonProps } from "./button";
import { ButtonGroup } from "./button-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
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

export interface SplitButtonMenuItem {
  label: ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
  destructive?: boolean;
  /** Trailing shortcut hint, e.g. "⌘K". Visual only. */
  shortcut?: ReactNode;
  icon?: ReactNode;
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
   * Menu entries for the chevron segment. When `menuItems` (or `menu`)
   * is given, the chevron becomes a DropdownMenu trigger and Radix owns
   * aria-expanded / keyboard behaviour.
   */
  menuItems?: SplitButtonMenuItem[];
  /**
   * Custom menu content (DropdownMenuItem / Label / Separator / Sub…)
   * rendered inside the dropdown panel. Rendered after `menuItems`
   * when both are given.
   */
  menu?: ReactNode;
  /** Menu alignment relative to the chevron. Default "end". */
  menuAlign?: "start" | "center" | "end";
  /**
   * Chevron segment click, only when no menu is given (backward
   * compatible placeholder behaviour). Ignored in menu mode.
   */
  onMenuClick?: () => void;
  /**
   * Whether the menu is open; reflected as aria-expanded. Only used
   * when no menu is given — in menu mode Radix manages it.
   */
  menuExpanded?: boolean;
  /** Accessible name for the chevron segment. */
  menuLabel?: string;
  /** Class for the outer group wrapper. */
  groupClassName?: string;
}

export function SplitButton({
  children,
  onClick,
  menuItems,
  menu,
  menuAlign = "end",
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
  const hasMenu = menuItems !== undefined || menu !== undefined;
  const chevronDisabled = disabled || loading;

  // In menu mode Radix injects aria-haspopup/aria-expanded/onClick via
  // Slot; passing them here (even as undefined) would override Radix.
  const chevron = (
    <IconButton
      aria-label={menuLabel}
      {...(hasMenu
        ? {}
        : {
            "aria-haspopup": "menu" as const,
            "aria-expanded": menuExpanded,
            onClick: () => onMenuClick?.(),
          })}
      variant={variant}
      size={size}
      disabled={chevronDisabled}
    >
      <ChevronDownIcon />
    </IconButton>
  );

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
      {hasMenu ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild disabled={chevronDisabled}>
            {chevron}
          </DropdownMenuTrigger>
          <DropdownMenuContent align={menuAlign}>
            {menuItems?.map((item, index) => (
              <DropdownMenuItem
                // biome-ignore lint/suspicious/noArrayIndexKey: menu entries are a static config list
                key={index}
                icon={item.icon}
                shortcut={item.shortcut}
                destructive={item.destructive}
                disabled={item.disabled}
                onSelect={() => item.onSelect?.()}
              >
                {item.label}
              </DropdownMenuItem>
            ))}
            {menu}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        chevron
      )}
    </ButtonGroup>
  );
}
