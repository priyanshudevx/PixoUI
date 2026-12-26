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

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogPortal = DialogPrimitive.Portal;
export const DialogClose = DialogPrimitive.Close;

export type DialogOverlayProps = ComponentProps<typeof DialogPrimitive.Overlay>;

export function DialogOverlay({ className, ...props }: DialogOverlayProps) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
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

const dialogContentVariants = cva(
  [
    "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto p-5",
    "rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface-raised)] text-[var(--pixoui-foreground)]",
    "shadow-[var(--pixoui-shadow-floating)]",
    "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
    "focus:outline-none",
    "motion-safe:transition-[opacity,transform] motion-safe:duration-[var(--pixoui-duration-arrive)] motion-safe:ease-[var(--pixoui-ease-arrive)]",
    "motion-safe:starting:scale-95 motion-safe:starting:opacity-0",
    "data-[state=closed]:opacity-0",
  ],
  {
    variants: {
      size: {
        sm: "max-w-sm",
        md: "max-w-md",
        lg: "max-w-2xl",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface DialogContentProps
  extends ComponentProps<typeof DialogPrimitive.Content>,
    VariantProps<typeof dialogContentVariants> {
  /** Built-in close (×) button in the top corner. Default true. */
  showClose?: boolean;
  /** Accessible name for the built-in close button. */
  closeLabel?: string;
  /** Classes for the scrim behind the panel. */
  overlayClassName?: string;
}

/**
 * Dialog panel. Renders its own portal + scrim, so usage is just
 * `<Dialog><DialogTrigger asChild>…</DialogTrigger><DialogContent>…`.
 * Escape and scrim click close it (Radix defaults); focus is trapped
 * and returned to the trigger on close.
 */
export function DialogContent({
  className,
  size,
  showClose = true,
  closeLabel = "Close dialog",
  overlayClassName,
  children,
  ...props
}: DialogContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay className={overlayClassName} />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(dialogContentVariants({ size }), className)}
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

export type DialogTitleProps = ComponentProps<typeof DialogPrimitive.Title>;

export function DialogTitle({ className, ...props }: DialogTitleProps) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "pe-8 text-[length:var(--pixoui-text-subheading)] leading-[var(--pixoui-leading-subheading)]",
        "tracking-[var(--pixoui-tracking-subheading)] font-[var(--pixoui-weight-medium)]",
        className,
      )}
      {...props}
    />
  );
}

export type DialogDescriptionProps = ComponentProps<
  typeof DialogPrimitive.Description
>;

export function DialogDescription({
  className,
  ...props
}: DialogDescriptionProps) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-[var(--pixoui-text-secondary)]", className)}
      {...props}
    />
  );
}

export type DialogHeaderProps = HTMLAttributes<HTMLDivElement>;

/** Groups DialogTitle + DialogDescription with tight spacing. */
export function DialogHeader({ className, ...props }: DialogHeaderProps) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    />
  );
}

export type DialogFooterProps = HTMLAttributes<HTMLDivElement>;

/** Action row: stacked on small screens, end-aligned from sm up. */
export function DialogFooter({ className, ...props }: DialogFooterProps) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

export { dialogContentVariants };
