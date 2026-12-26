"use client";

import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./lib/cn";

/** Original check glyph (own drawing, currentColor). */
function CheckGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="size-3.5"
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

/** Original dot glyph for radio items (own drawing, currentColor). */
function DotGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-2"
    >
      <circle cx="12" cy="12" r="5" />
    </svg>
  );
}

/** Original chevron-right glyph for submenus (own drawing, currentColor). */
function ChevronRightGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className="size-3.5"
    >
      <path
        d="M9.5 6 15.5 12 9.5 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const contentClassName = [
  "z-50 min-w-44 overflow-hidden p-1",
  "rounded-[var(--pixoui-radius-floating)] bg-[var(--pixoui-surface-raised)] text-[var(--pixoui-foreground)]",
  "shadow-[var(--pixoui-shadow-floating)]",
  "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
  "origin-[var(--radix-dropdown-menu-content-transform-origin)]",
  "motion-safe:transition-[opacity,transform] motion-safe:duration-[var(--pixoui-duration-pop)] motion-safe:ease-[var(--pixoui-ease-arrive)]",
  "motion-safe:starting:scale-95 motion-safe:starting:opacity-0",
  "data-[state=closed]:opacity-0",
].join(" ");

const itemClassName = [
  "relative flex cursor-pointer items-center gap-2 px-2.5 py-1.5 select-none outline-none",
  "rounded-[var(--pixoui-radius-row)]",
  "data-[highlighted]:bg-[var(--pixoui-fill-soft)]",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-[var(--pixoui-disabled-opacity)]",
  "[&_svg]:shrink-0",
].join(" ");

export const DropdownMenu = DropdownMenuPrimitive.Root;
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
export const DropdownMenuGroup = DropdownMenuPrimitive.Group;
export const DropdownMenuPortal = DropdownMenuPrimitive.Portal;
export const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;
export const DropdownMenuSub = DropdownMenuPrimitive.Sub;

export type DropdownMenuContentProps = ComponentProps<
  typeof DropdownMenuPrimitive.Content
>;

export function DropdownMenuContent({
  className,
  sideOffset = 6,
  ...props
}: DropdownMenuContentProps) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        className={cn(contentClassName, className)}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

export type DropdownMenuSubContentProps = ComponentProps<
  typeof DropdownMenuPrimitive.SubContent
>;

export function DropdownMenuSubContent({
  className,
  sideOffset = 4,
  ...props
}: DropdownMenuSubContentProps) {
  return (
    <DropdownMenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      sideOffset={sideOffset}
      className={cn(contentClassName, className)}
      {...props}
    />
  );
}

export interface DropdownMenuItemProps
  extends ComponentProps<typeof DropdownMenuPrimitive.Item> {
  /** Leading icon slot. */
  icon?: ReactNode;
  /** Trailing shortcut hint, e.g. "⌘K". Rendered muted; purely visual. */
  shortcut?: ReactNode;
  /** Danger styling for destructive actions (delete, remove…). */
  destructive?: boolean;
  /** Extra start padding, to align with checkable items. */
  inset?: boolean;
}

export function DropdownMenuItem({
  className,
  icon,
  shortcut,
  destructive = false,
  inset = false,
  children,
  ...props
}: DropdownMenuItemProps) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-destructive={destructive || undefined}
      className={cn(
        itemClassName,
        inset && "ps-8",
        destructive &&
          "text-[var(--pixoui-danger-strong)] data-[highlighted]:bg-[var(--pixoui-danger-subtle)]",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span
          aria-hidden="true"
          className="flex shrink-0 items-center text-[var(--pixoui-text-muted)] [&_svg]:size-[var(--pixoui-icon-md)]"
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {shortcut ? (
        <DropdownMenuShortcut>{shortcut}</DropdownMenuShortcut>
      ) : null}
    </DropdownMenuPrimitive.Item>
  );
}

export interface DropdownMenuCheckboxItemProps
  extends ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> {
  destructive?: boolean;
}

export function DropdownMenuCheckboxItem({
  className,
  destructive = false,
  children,
  ...props
}: DropdownMenuCheckboxItemProps) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(
        itemClassName,
        "ps-8",
        destructive &&
          "text-[var(--pixoui-danger-strong)] data-[highlighted]:bg-[var(--pixoui-danger-subtle)]",
        className,
      )}
      {...props}
    >
      <span className="absolute start-2.5 flex size-3.5 items-center justify-center text-[var(--pixoui-accent-strong)]">
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckGlyph />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </DropdownMenuPrimitive.CheckboxItem>
  );
}

export interface DropdownMenuRadioItemProps
  extends ComponentProps<typeof DropdownMenuPrimitive.RadioItem> {
  destructive?: boolean;
}

export function DropdownMenuRadioItem({
  className,
  destructive = false,
  children,
  ...props
}: DropdownMenuRadioItemProps) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(
        itemClassName,
        "ps-8",
        destructive &&
          "text-[var(--pixoui-danger-strong)] data-[highlighted]:bg-[var(--pixoui-danger-subtle)]",
        className,
      )}
      {...props}
    >
      <span className="absolute start-2.5 flex size-3.5 items-center justify-center text-[var(--pixoui-accent-strong)]">
        <DropdownMenuPrimitive.ItemIndicator>
          <DotGlyph />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      <span className="min-w-0 flex-1 truncate">{children}</span>
    </DropdownMenuPrimitive.RadioItem>
  );
}

export interface DropdownMenuLabelProps
  extends ComponentProps<typeof DropdownMenuPrimitive.Label> {
  inset?: boolean;
}

export function DropdownMenuLabel({
  className,
  inset = false,
  ...props
}: DropdownMenuLabelProps) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      className={cn(
        "px-2.5 py-1.5 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
        "font-[var(--pixoui-weight-medium)] text-[var(--pixoui-text-muted)]",
        inset && "ps-8",
        className,
      )}
      {...props}
    />
  );
}

export type DropdownMenuSeparatorProps = ComponentProps<
  typeof DropdownMenuPrimitive.Separator
>;

export function DropdownMenuSeparator({
  className,
  ...props
}: DropdownMenuSeparatorProps) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn(
        "-mx-1 my-1 h-px bg-[var(--pixoui-border-subtle)]",
        className,
      )}
      {...props}
    />
  );
}

export interface DropdownMenuShortcutProps {
  className?: string;
  children?: ReactNode;
}

export function DropdownMenuShortcut({
  className,
  children,
}: DropdownMenuShortcutProps) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        "ms-auto ps-4 text-[length:var(--pixoui-text-caption)] tracking-[var(--pixoui-tracking-caption)] text-[var(--pixoui-text-muted)]",
        className,
      )}
    >
      {children}
    </span>
  );
}

export interface DropdownMenuSubTriggerProps
  extends ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> {
  icon?: ReactNode;
  inset?: boolean;
}

export function DropdownMenuSubTrigger({
  className,
  icon,
  inset = false,
  children,
  ...props
}: DropdownMenuSubTriggerProps) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(
        itemClassName,
        inset && "ps-8",
        "data-[state=open]:bg-[var(--pixoui-fill-soft)]",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span
          aria-hidden="true"
          className="flex shrink-0 items-center text-[var(--pixoui-text-muted)] [&_svg]:size-[var(--pixoui-icon-md)]"
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      <span
        aria-hidden="true"
        className="ms-auto text-[var(--pixoui-text-muted)]"
      >
        <ChevronRightGlyph />
      </span>
    </DropdownMenuPrimitive.SubTrigger>
  );
}
