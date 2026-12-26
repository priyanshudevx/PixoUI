"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cn } from "./lib/cn";

export type TooltipProviderProps = ComponentProps<
  typeof TooltipPrimitive.Provider
>;

/** Wrap the app (or a subtree) once; tooltips inside share delay grouping. */
export function TooltipProvider({
  delayDuration = 300,
  skipDelayDuration = 300,
  ...props
}: TooltipProviderProps) {
  return (
    <TooltipPrimitive.Provider
      delayDuration={delayDuration}
      skipDelayDuration={skipDelayDuration}
      {...props}
    />
  );
}

export const TooltipRoot = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;
export const TooltipPortal = TooltipPrimitive.Portal;

export interface TooltipContentProps
  extends ComponentProps<typeof TooltipPrimitive.Content> {
  /** Show the small arrow pointing at the trigger. Default false. */
  arrow?: boolean;
}

export function TooltipContent({
  className,
  sideOffset = 6,
  arrow = false,
  children,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "z-50 flex max-w-64 items-center gap-2 px-2.5 py-1.5",
          "rounded-[var(--pixoui-radius-row)] bg-[var(--pixoui-surface-inverted)] text-[var(--pixoui-background)]",
          "shadow-[var(--pixoui-shadow-floating)]",
          "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
          "font-[var(--pixoui-weight-medium)]",
          "origin-[var(--radix-tooltip-content-transform-origin)]",
          "motion-safe:transition-[opacity,transform] motion-safe:duration-[var(--pixoui-duration-pop)] motion-safe:ease-[var(--pixoui-ease-arrive)]",
          "motion-safe:starting:scale-95 motion-safe:starting:opacity-0",
          "data-[state=closed]:opacity-0",
          className,
        )}
        {...props}
      >
        {children}
        {arrow ? (
          <TooltipPrimitive.Arrow className="fill-[var(--pixoui-surface-inverted)]" />
        ) : null}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

/**
 * Small inline keycap for shortcut hints. Local to Tooltip on purpose:
 * the shared Kbd component lives in its own module.
 */
function ShortcutKeycap({ children }: { children: ReactNode }) {
  return (
    <kbd
      className={cn(
        "inline-flex min-w-5 items-center justify-center rounded-[6px] px-1 py-px",
        "bg-[color-mix(in_oklch,var(--pixoui-background),transparent_82%)]",
        "font-[family-name:var(--pixoui-font-mono)] text-[11px] leading-4",
        "font-[var(--pixoui-weight-mono)] text-[var(--pixoui-background)]",
      )}
    >
      {children}
    </kbd>
  );
}

export interface TooltipProps {
  /** Tooltip text. */
  label: ReactNode;
  /** Shortcut hint: one key ("K") or a chord (["⌘", "K"]). Visual only. */
  shortcut?: string | string[];
  side?: TooltipContentProps["side"];
  align?: TooltipContentProps["align"];
  sideOffset?: number;
  /** Overrides the provider delay for this tooltip. */
  delayDuration?: number;
  arrow?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  contentClassName?: string;
  /** The trigger element; must accept a ref and props (button, IconButton…). */
  children: ReactElement;
}

/**
 * Simple tooltip: `<Tooltip label="Save" shortcut={["⌘","S"]}><Button/></Tooltip>`.
 * Needs a TooltipProvider ancestor. For full control use TooltipRoot /
 * TooltipTrigger / TooltipContent.
 */
export function Tooltip({
  label,
  shortcut,
  side = "top",
  align = "center",
  sideOffset,
  delayDuration,
  arrow = false,
  open,
  defaultOpen,
  onOpenChange,
  contentClassName,
  children,
}: TooltipProps) {
  const keys =
    shortcut === undefined
      ? []
      : Array.isArray(shortcut)
        ? shortcut
        : [shortcut];
  return (
    <TooltipPrimitive.Root
      delayDuration={delayDuration}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipContent
        side={side}
        align={align}
        sideOffset={sideOffset}
        arrow={arrow}
        className={contentClassName}
      >
        <span>{label}</span>
        {keys.length > 0 ? (
          <span aria-hidden="true" className="flex items-center gap-1">
            {keys.map((key, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: shortcut keys are a static chord, order is identity
              <ShortcutKeycap key={`${key}-${index}`}>{key}</ShortcutKeycap>
            ))}
          </span>
        ) : null}
      </TooltipContent>
    </TooltipPrimitive.Root>
  );
}
