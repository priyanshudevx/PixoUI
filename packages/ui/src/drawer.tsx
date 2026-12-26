"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, HTMLAttributes } from "react";
import { cn } from "./lib/cn";

/** Original close glyph (own drawing, currentColor). */
function CloseGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4">
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Drawer is a Dialog anchored to an edge: same focus trap, Escape and
 * scrim-click behaviour, panel slides in from `side`.
 */
export const Drawer = DialogPrimitive.Root;
export const DrawerTrigger = DialogPrimitive.Trigger;
export const DrawerPortal = DialogPrimitive.Portal;
export const DrawerClose = DialogPrimitive.Close;

export type DrawerOverlayProps = ComponentProps<typeof DialogPrimitive.Overlay>;

export function DrawerOverlay({ className, ...props }: DrawerOverlayProps) {
  return (
    <DialogPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-[var(--pixoui-scrim)]",
        "motion-safe:transition-opacity motion-safe:duration-[var(--pixoui-duration-fade)] motion-safe:ease-[var(--pixoui-ease-out)]",
        "motion-safe:starting:opacity-0 data-[state=closed]:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

const drawerContentVariants = cva(
  [
    "fixed z-50 flex flex-col gap-4 overflow-y-auto p-5",
    "bg-[var(--pixoui-surface-raised)] text-[var(--pixoui-foreground)]",
    "shadow-[var(--pixoui-shadow-floating)]",
    "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
    "focus:outline-none",
    "motion-safe:transition-[opacity,transform] motion-safe:duration-[var(--pixoui-duration-arrive)] motion-safe:ease-[var(--pixoui-ease-arrive)]",
    "data-[state=closed]:opacity-0",
  ],
  {
    variants: {
      side: {
        left: "inset-y-0 start-0 h-full border-e border-solid border-[var(--pixoui-border-subtle)] motion-safe:starting:-translate-x-full",
        right:
          "inset-y-0 end-0 h-full border-s border-solid border-[var(--pixoui-border-subtle)] motion-safe:starting:translate-x-full",
        bottom:
          "inset-x-0 bottom-0 max-h-[85dvh] w-full rounded-t-[var(--pixoui-radius-panel)] border-t border-solid border-[var(--pixoui-border-subtle)] motion-safe:starting:translate-y-full",
      },
      size: {
        sm: "",
        md: "",
        lg: "",
      },
    },
    compoundVariants: [
      { side: "left", size: "sm", className: "w-72 max-w-[calc(100vw-2rem)]" },
      { side: "left", size: "md", className: "w-96 max-w-[calc(100vw-2rem)]" },
      {
        side: "left",
        size: "lg",
        className: "w-[32rem] max-w-[calc(100vw-2rem)]",
      },
      {
        side: "right",
        size: "sm",
        className: "w-72 max-w-[calc(100vw-2rem)]",
      },
      {
        side: "right",
        size: "md",
        className: "w-96 max-w-[calc(100vw-2rem)]",
      },
      {
        side: "right",
        size: "lg",
        className: "w-[32rem] max-w-[calc(100vw-2rem)]",
      },
      { side: "bottom", size: "sm", className: "max-h-[50dvh]" },
      { side: "bottom", size: "md", className: "max-h-[70dvh]" },
      { side: "bottom", size: "lg", className: "max-h-[85dvh]" },
    ],
    defaultVariants: { side: "right", size: "md" },
  },
);

export interface DrawerContentProps
  extends ComponentProps<typeof DialogPrimitive.Content>,
    VariantProps<typeof drawerContentVariants> {
  /** Built-in close (×) button in the top corner. Default true. */
  showClose?: boolean;
  /** Accessible name for the built-in close button. */
  closeLabel?: string;
  /** Classes for the scrim behind the panel. */
  overlayClassName?: string;
}

/**
 * Drawer panel; renders its own portal + scrim. `size` is the panel
 * width for left/right drawers and the max height for bottom drawers.
 */
export function DrawerContent({
  className,
  side,
  size,
  showClose = true,
  closeLabel = "Close drawer",
  overlayClassName,
  children,
  ...props
}: DrawerContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DrawerOverlay className={overlayClassName} />
      <DialogPrimitive.Content
        data-slot="drawer-content"
        data-side={side ?? "right"}
        className={cn(drawerContentVariants({ side, size }), className)}
        {...props}
      >
        {children}
        {showClose ? (
          <DialogPrimitive.Close
            aria-label={closeLabel}
            className={cn(
              "absolute end-3 top-3 inline-flex size-[var(--pixoui-control-sm)] cursor-pointer items-center justify-center",
              "rounded-[var(--pixoui-radius-button)] text-[var(--pixoui-text-muted)]",
              "motion-safe:transition-[background-color,color] motion-safe:duration-[var(--pixoui-duration-hover-in)]",
              "hover:bg-[var(--pixoui-fill-soft)] hover:text-[var(--pixoui-foreground)]",
              "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
            )}
          >
            <CloseGlyph />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export type DrawerTitleProps = ComponentProps<typeof DialogPrimitive.Title>;

export function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return (
    <DialogPrimitive.Title
      data-slot="drawer-title"
      className={cn(
        "pe-8 text-[length:var(--pixoui-text-subheading)] leading-[var(--pixoui-leading-subheading)]",
        "tracking-[var(--pixoui-tracking-subheading)] font-[var(--pixoui-weight-medium)]",
        className,
      )}
      {...props}
    />
  );
}

export type DrawerDescriptionProps = ComponentProps<
  typeof DialogPrimitive.Description
>;

export function DrawerDescription({
  className,
  ...props
}: DrawerDescriptionProps) {
  return (
    <DialogPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-[var(--pixoui-text-secondary)]", className)}
      {...props}
    />
  );
}

export type DrawerHeaderProps = HTMLAttributes<HTMLDivElement>;

export function DrawerHeader({ className, ...props }: DrawerHeaderProps) {
  return (
    <div
      data-slot="drawer-header"
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    />
  );
}

export type DrawerFooterProps = HTMLAttributes<HTMLDivElement>;

/** Action row pinned to the bottom of the drawer. */
export function DrawerFooter({ className, ...props }: DrawerFooterProps) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "mt-auto flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export { drawerContentVariants };
