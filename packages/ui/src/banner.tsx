"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { useState } from "react";
import { cn } from "./lib/cn";

const bannerVariants = cva(
  [
    "flex w-full items-center gap-3 px-4 py-2.5",
    "font-[family-name:var(--pixoui-font-sans)]",
    "text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
  ],
  {
    variants: {
      variant: {
        neutral:
          "bg-[var(--pixoui-surface-inverted)] text-[var(--pixoui-background)]",
        accent: "bg-[var(--pixoui-accent)] text-[var(--pixoui-on-accent)]",
        info: "bg-[var(--pixoui-info)] text-[var(--pixoui-on-info)]",
        success: "bg-[var(--pixoui-success)] text-[var(--pixoui-on-success)]",
        warning: "bg-[var(--pixoui-warning)] text-[var(--pixoui-on-warning)]",
        danger: "bg-[var(--pixoui-danger)] text-[var(--pixoui-on-danger)]",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export type BannerVariant = NonNullable<
  VariantProps<typeof bannerVariants>["variant"]
>;

export interface BannerProps extends VariantProps<typeof bannerVariants> {
  /** Leading icon slot. */
  icon?: ReactNode;
  /** Action slot (button/link) shown after the message. */
  action?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
  children: ReactNode;
}

/** Full-width announcement strip. Dismiss hides it locally and notifies. */
export function Banner({
  variant = "neutral",
  icon,
  action,
  dismissible = false,
  onDismiss,
  dismissLabel = "Dismiss banner",
  className,
  children,
}: BannerProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <div
      data-slot="banner"
      data-variant={variant ?? "neutral"}
      role="status"
      className={cn(bannerVariants({ variant }), className)}
    >
      {icon ? (
        <span data-slot="banner-icon" className="shrink-0 [&_svg]:size-4">
          {icon}
        </span>
      ) : null}
      <div className="min-w-0 flex-1">{children}</div>
      {action ? (
        <div
          data-slot="banner-action"
          className="flex shrink-0 items-center gap-2"
        >
          {action}
        </div>
      ) : null}
      {dismissible ? (
        <button
          type="button"
          data-slot="banner-dismiss"
          aria-label={dismissLabel}
          onClick={() => {
            setDismissed(true);
            onDismiss?.();
          }}
          className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-80 hover:opacity-100 focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-current"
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

export { bannerVariants };
