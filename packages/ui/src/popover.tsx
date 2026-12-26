"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import type { ComponentProps } from "react";
import { cn } from "./lib/cn";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export const PopoverAnchor = PopoverPrimitive.Anchor;
export const PopoverPortal = PopoverPrimitive.Portal;
export const PopoverClose = PopoverPrimitive.Close;

export interface PopoverContentProps
  extends ComponentProps<typeof PopoverPrimitive.Content> {
  /** Show the small arrow pointing at the trigger. Default false. */
  arrow?: boolean;
}

/**
 * Floating panel anchored to the trigger. `side`/`align` (and their
 * offsets) pass straight through to Radix; collision handling flips it
 * when space runs out. Escape and outside click close it.
 */
export function PopoverContent({
  className,
  sideOffset = 6,
  arrow = false,
  children,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        sideOffset={sideOffset}
        className={cn(
          "z-50 w-72 max-w-[calc(100vw-2rem)] p-4",
          "rounded-[var(--pixoui-radius-floating)] bg-[var(--pixoui-surface-raised)] text-[var(--pixoui-foreground)]",
          "shadow-[var(--pixoui-shadow-floating)]",
          "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
          "origin-[var(--radix-popover-content-transform-origin)]",
          "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
          "motion-safe:transition-[opacity,transform] motion-safe:duration-[var(--pixoui-duration-pop)] motion-safe:ease-[var(--pixoui-ease-arrive)]",
          "motion-safe:starting:scale-95 motion-safe:starting:opacity-0",
          "data-[state=closed]:opacity-0",
          className,
        )}
        {...props}
      >
        {children}
        {arrow ? (
          <PopoverPrimitive.Arrow className="fill-[var(--pixoui-surface-raised)]" />
        ) : null}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
