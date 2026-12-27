"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { useState } from "react";
import { cn } from "./lib/cn";

/**
 * Alert-frame style: a subtle tinted surface with a hairline border in
 * the tone colour, foreground text, and a tone-coloured icon — not a
 * solid saturated strip.
 */
const bannerVariants = cva(
  [
    "flex w-full flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3",
    "rounded-[var(--pixoui-radius-surface)]",
    "font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
    "text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
  ],
  {
    variants: {
      variant: {
        neutral:
          "bg-[var(--pixoui-surface-soft)] shadow-[inset_0_0_0_1px_var(--pixoui-border)] [&_[data-slot=banner-icon]]:text-[var(--pixoui-text-secondary)]",
        accent:
          "bg-[var(--pixoui-accent-subtle)] shadow-[inset_0_0_0_1px_var(--pixoui-accent)] [&_[data-slot=banner-icon]]:text-[var(--pixoui-accent-strong)]",
        info: "bg-[var(--pixoui-info-subtle)] shadow-[inset_0_0_0_1px_var(--pixoui-info)] [&_[data-slot=banner-icon]]:text-[var(--pixoui-info-strong)]",
        success:
          "bg-[var(--pixoui-success-subtle)] shadow-[inset_0_0_0_1px_var(--pixoui-success)] [&_[data-slot=banner-icon]]:text-[var(--pixoui-success-strong)]",
        warning:
          "bg-[var(--pixoui-warning-subtle)] shadow-[inset_0_0_0_1px_var(--pixoui-warning)] [&_[data-slot=banner-icon]]:text-[var(--pixoui-warning-strong)]",
        danger:
          "bg-[var(--pixoui-danger-subtle)] shadow-[inset_0_0_0_1px_var(--pixoui-danger)] [&_[data-slot=banner-icon]]:text-[var(--pixoui-danger-strong)]",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

export type BannerVariant = NonNullable<
  VariantProps<typeof bannerVariants>["variant"]
>;

/** Original status glyphs (own drawings, currentColor). */
function BannerGlyph({ variant }: { variant: BannerVariant }) {
  const common = { viewBox: "0 0 16 16", fill: "none", className: "size-4" };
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

export interface BannerProps extends VariantProps<typeof bannerVariants> {
  /** Leading icon. Defaults to a tone glyph; pass `null` to hide it. */
  icon?: ReactNode;
  /** Action slot (button/link) shown after the message. */
  action?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
  children: ReactNode;
}

/** Page-level announcement frame. Dismiss hides it locally and notifies. */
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
  const tone = variant ?? "neutral";
  return (
    <div
      data-slot="banner"
      data-variant={tone}
      role={tone === "danger" ? "alert" : "status"}
      className={cn(bannerVariants({ variant: tone }), className)}
    >
      {icon !== null ? (
        <span data-slot="banner-icon" className="shrink-0 [&_svg]:size-4">
          {icon ?? <BannerGlyph variant={tone} />}
        </span>
      ) : null}
      <div className="min-w-0 flex-1 basis-48">{children}</div>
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
          // ::before extends the 24px visual button to a 44px touch area.
          className="relative flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--pixoui-text-muted)] before:absolute before:-inset-2.5 before:content-[''] hover:bg-[var(--pixoui-fill-soft)] hover:text-[var(--pixoui-foreground)] focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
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
