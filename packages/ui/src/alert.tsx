"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { useState } from "react";
import { cn } from "./lib/cn";

const alertVariants = cva(
  [
    "flex items-start gap-2.5 p-3.5",
    "rounded-[var(--pixoui-radius-surface)]",
    "font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
  ],
  {
    variants: {
      variant: {
        neutral:
          "bg-[var(--pixoui-surface-soft)] shadow-[inset_0_0_0_1px_var(--pixoui-border)] [&_[data-slot=alert-icon]]:text-[var(--pixoui-text-secondary)]",
        info: "bg-[var(--pixoui-info-subtle)] shadow-[inset_0_0_0_1px_var(--pixoui-info)] [&_[data-slot=alert-icon]]:text-[var(--pixoui-info-strong)]",
        success:
          "bg-[var(--pixoui-success-subtle)] shadow-[inset_0_0_0_1px_var(--pixoui-success)] [&_[data-slot=alert-icon]]:text-[var(--pixoui-success-strong)]",
        warning:
          "bg-[var(--pixoui-warning-subtle)] shadow-[inset_0_0_0_1px_var(--pixoui-warning)] [&_[data-slot=alert-icon]]:text-[var(--pixoui-warning-strong)]",
        danger:
          "bg-[var(--pixoui-danger-subtle)] shadow-[inset_0_0_0_1px_var(--pixoui-danger)] [&_[data-slot=alert-icon]]:text-[var(--pixoui-danger-strong)]",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export type AlertVariant = NonNullable<
  VariantProps<typeof alertVariants>["variant"]
>;

/** Original status glyphs (own drawings, currentColor). */
function AlertGlyph({ variant }: { variant: AlertVariant }) {
  const common = {
    viewBox: "0 0 16 16",
    fill: "none",
    className: "size-4",
  };
  if (variant === "success") {
    return (
      <svg aria-hidden="true" {...common}>
        <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="m5.5 8.2 1.8 1.8 3.4-3.8"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (variant === "warning" || variant === "danger") {
    return (
      <svg aria-hidden="true" {...common}>
        <path
          d="M8 2.2 14.3 13H1.7L8 2.2Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M8 6v3.4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="8" cy="11.2" r="0.9" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" {...common}>
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 7.2v3.6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="8" cy="4.8" r="0.9" fill="currentColor" />
    </svg>
  );
}

export interface AlertProps extends VariantProps<typeof alertVariants> {
  title?: ReactNode;
  description?: ReactNode;
  /** Custom icon; pass `null` to hide the default glyph. */
  icon?: ReactNode;
  /** Action slot rendered under the text. */
  action?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
  children?: ReactNode;
}

export function Alert({
  variant = "neutral",
  title,
  description,
  icon,
  action,
  dismissible = false,
  onDismiss,
  dismissLabel = "Dismiss",
  className,
  children,
}: AlertProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  const tone = variant ?? "neutral";
  return (
    <div
      data-slot="alert"
      data-variant={tone}
      role={tone === "danger" ? "alert" : "status"}
      className={cn(alertVariants({ variant: tone }), className)}
    >
      {icon !== null ? (
        <span data-slot="alert-icon" className="mt-0.5 shrink-0">
          {icon ?? <AlertGlyph variant={tone} />}
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {title ? (
          <p className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]">
            {title}
          </p>
        ) : null}
        {description ? (
          <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]">
            {description}
          </p>
        ) : null}
        {children}
        {action ? (
          <div data-slot="alert-action" className="mt-1.5 flex flex-wrap gap-2">
            {action}
          </div>
        ) : null}
      </div>
      {dismissible ? (
        <button
          type="button"
          data-slot="alert-dismiss"
          aria-label={dismissLabel}
          onClick={() => {
            setDismissed(true);
            onDismiss?.();
          }}
          className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--pixoui-text-muted)] hover:bg-[var(--pixoui-fill-soft)] hover:text-[var(--pixoui-foreground)] focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            className="size-3.5"
          >
            <path
              d="m4.5 4.5 7 7m0-7-7 7"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      ) : null}
    </div>
  );
}

export { alertVariants };
