import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./lib/cn";

const statusDotVariants = cva("relative inline-flex shrink-0 rounded-full", {
  variants: {
    tone: {
      neutral: "bg-[var(--pixoui-text-muted)]",
      success: "bg-[var(--pixoui-success)]",
      danger: "bg-[var(--pixoui-danger)]",
      warning: "bg-[var(--pixoui-warning)]",
      info: "bg-[var(--pixoui-info)]",
      accent: "bg-[var(--pixoui-accent)]",
      // Agent-state hues from the foundation agent tokens.
      idle: "bg-[var(--pixoui-agent-idle)]",
      working: "bg-[var(--pixoui-agent-working)]",
      waiting: "bg-[var(--pixoui-agent-waiting)]",
      done: "bg-[var(--pixoui-agent-done)]",
      error: "bg-[var(--pixoui-agent-error)]",
    },
    size: {
      sm: "size-3",
      md: "size-4",
      lg: "size-5",
    },
  },
  defaultVariants: { tone: "neutral", size: "md" },
});

export type StatusTone = NonNullable<
  VariantProps<typeof statusDotVariants>["tone"]
>;

export interface StatusDotProps extends VariantProps<typeof statusDotVariants> {
  /** Pulsing halo. Always off under prefers-reduced-motion. */
  pulse?: boolean;
  /** Accessible/visible label, e.g. "Online". */
  label?: string;
  /** Show the label next to the dot instead of screen-reader only. */
  showLabel?: boolean;
  className?: string;
}

export function StatusDot({
  tone = "neutral",
  size,
  pulse = false,
  label,
  showLabel = false,
  className,
}: StatusDotProps) {
  const dot = (
    <span
      data-slot="status-dot"
      data-tone={tone ?? "neutral"}
      {...(label && !showLabel
        ? { role: "img" as const, "aria-label": label }
        : { "aria-hidden": true as const })}
      className={cn(statusDotVariants({ tone, size }), !showLabel && className)}
    >
      {pulse ? (
        <span
          data-slot="status-dot-pulse"
          aria-hidden="true"
          className="absolute inset-0 animate-ping rounded-full bg-current opacity-60 motion-reduce:animate-none"
        />
      ) : null}
    </span>
  );
  if (!showLabel) return dot;
  return (
    <span
      data-slot="status-dot-labelled"
      className={cn(
        "inline-flex items-center gap-2 font-[family-name:var(--pixoui-font-sans)]",
        "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]",
        className,
      )}
    >
      {dot}
      {label}
    </span>
  );
}

export { statusDotVariants };
