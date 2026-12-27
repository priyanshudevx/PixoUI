import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "./lib/cn";

const badgeVariants = cva(
  [
    "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap select-none",
    "rounded-[var(--pixoui-radius-button)]",
    "font-[family-name:var(--pixoui-font-sans)] font-[var(--pixoui-weight-medium)]",
    "[&_svg]:size-3.5 [&_svg]:shrink-0",
  ],
  {
    variants: {
      tone: {
        neutral: "",
        success: "",
        danger: "",
        warning: "",
        info: "",
        accent: "",
      },
      variant: {
        soft: "",
        solid: "",
        outline: "bg-transparent shadow-[inset_0_0_0_1px_currentColor]",
        plain: "bg-transparent px-0",
      },
      size: {
        // Heights follow the control scale: sm 28px, md 36px.
        sm: "h-[var(--pixoui-control-sm)] px-2.5 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
        md: "h-[var(--pixoui-control-lg)] px-3 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
      },
    },
    compoundVariants: [
      {
        tone: "neutral",
        variant: "soft",
        class:
          "bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-secondary)]",
      },
      {
        tone: "neutral",
        variant: "solid",
        class:
          "bg-[var(--pixoui-surface-inverted)] text-[var(--pixoui-background)]",
      },
      {
        tone: "neutral",
        variant: ["outline", "plain"],
        class: "text-[var(--pixoui-text-secondary)]",
      },
      {
        tone: "success",
        variant: "soft",
        class:
          "bg-[var(--pixoui-success-subtle)] text-[var(--pixoui-success-strong)]",
      },
      {
        tone: "success",
        variant: "solid",
        class: "bg-[var(--pixoui-success)] text-[var(--pixoui-on-success)]",
      },
      {
        tone: "success",
        variant: ["outline", "plain"],
        class: "text-[var(--pixoui-success-strong)]",
      },
      {
        tone: "danger",
        variant: "soft",
        class:
          "bg-[var(--pixoui-danger-subtle)] text-[var(--pixoui-danger-strong)]",
      },
      {
        tone: "danger",
        variant: "solid",
        class: "bg-[var(--pixoui-danger)] text-[var(--pixoui-on-danger)]",
      },
      {
        tone: "danger",
        variant: ["outline", "plain"],
        class: "text-[var(--pixoui-danger-strong)]",
      },
      {
        tone: "warning",
        variant: "soft",
        class:
          "bg-[var(--pixoui-warning-subtle)] text-[var(--pixoui-warning-strong)]",
      },
      {
        tone: "warning",
        variant: "solid",
        class: "bg-[var(--pixoui-warning)] text-[var(--pixoui-on-warning)]",
      },
      {
        tone: "warning",
        variant: ["outline", "plain"],
        class: "text-[var(--pixoui-warning-strong)]",
      },
      {
        tone: "info",
        variant: "soft",
        class:
          "bg-[var(--pixoui-info-subtle)] text-[var(--pixoui-info-strong)]",
      },
      {
        tone: "info",
        variant: "solid",
        class: "bg-[var(--pixoui-info)] text-[var(--pixoui-on-info)]",
      },
      {
        tone: "info",
        variant: ["outline", "plain"],
        class: "text-[var(--pixoui-info-strong)]",
      },
      {
        tone: "accent",
        variant: "soft",
        class:
          "bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)]",
      },
      {
        tone: "accent",
        variant: "solid",
        class: "bg-[var(--pixoui-accent)] text-[var(--pixoui-on-accent)]",
      },
      {
        tone: "accent",
        variant: ["outline", "plain"],
        class: "text-[var(--pixoui-accent-strong)]",
      },
    ],
    defaultVariants: { tone: "neutral", variant: "soft", size: "sm" },
  },
);

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>;

const dotTone: Record<BadgeTone, string> = {
  neutral: "bg-[var(--pixoui-text-muted)]",
  success: "bg-[var(--pixoui-success)]",
  danger: "bg-[var(--pixoui-danger)]",
  warning: "bg-[var(--pixoui-warning)]",
  info: "bg-[var(--pixoui-info)]",
  accent: "bg-[var(--pixoui-accent)]",
};

export interface BadgeProps extends VariantProps<typeof badgeVariants> {
  /** Leading status dot in the tone colour. */
  dot?: boolean;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Badge({
  tone = "neutral",
  variant,
  size,
  dot = false,
  icon,
  className,
  children,
}: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-tone={tone ?? "neutral"}
      data-variant={variant ?? "soft"}
      data-size={size ?? "sm"}
      className={cn(badgeVariants({ tone, variant, size }), className)}
    >
      {dot ? (
        <span
          data-slot="badge-dot"
          aria-hidden="true"
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            dotTone[tone ?? "neutral"],
          )}
        />
      ) : null}
      {icon}
      {children}
    </span>
  );
}

export interface BadgeCountProps {
  count: number;
  /** Counts above this render as `max+`. Defaults to 99. */
  max?: number;
  tone?: BadgeTone;
  /** Render just a dot (count announced via aria-label). */
  dot?: boolean;
  /** Accessible label; defaults to the count text. */
  label?: string;
  className?: string;
}

export function BadgeCount({
  count,
  max = 99,
  tone = "danger",
  dot = false,
  label,
  className,
}: BadgeCountProps) {
  const text = count > max ? `${max}+` : String(count);
  if (dot) {
    return (
      <span
        data-slot="badge-count"
        data-dot="true"
        role="img"
        aria-label={label ?? `${text} unread`}
        className={cn(
          "inline-block size-2 shrink-0 rounded-full",
          dotTone[tone],
          className,
        )}
      />
    );
  }
  return (
    <span
      data-slot="badge-count"
      role="img"
      aria-label={label ?? text}
      className={cn(
        badgeVariants({ tone, variant: "solid", size: "sm" }),
        "h-5 min-w-5 justify-center px-1.5 tabular-nums",
        className,
      )}
    >
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

export { badgeVariants };
