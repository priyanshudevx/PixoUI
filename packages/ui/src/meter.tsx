import type { ReactNode } from "react";
import { useId } from "react";
import { cn } from "./lib/cn";

export type MeterTone = "neutral" | "success" | "warning" | "danger" | "accent";

const fillTone: Record<MeterTone, string> = {
  neutral: "bg-[var(--pixoui-text-secondary)]",
  success: "bg-[var(--pixoui-success)]",
  warning: "bg-[var(--pixoui-warning)]",
  danger: "bg-[var(--pixoui-danger)]",
  accent: "bg-[var(--pixoui-accent)]",
};

export interface MeterProps {
  value: number;
  max?: number;
  min?: number;
  label?: ReactNode;
  /** Text shown at the end of the label row. Defaults to a percentage. */
  valueText?: ReactNode;
  showValue?: boolean;
  /** Explicit tone; otherwise derived from thresholds. */
  tone?: MeterTone;
  /** Fraction (0–1) at/above which tone becomes warning. Default 0.75. */
  warningAt?: number;
  /** Fraction (0–1) at/above which tone becomes danger. Default 0.9. */
  dangerAt?: number;
  size?: "sm" | "md";
  "aria-label"?: string;
  className?: string;
}

/** Usage/capacity meter with role="meter" semantics. */
export function Meter({
  value,
  max = 100,
  min = 0,
  label,
  valueText,
  showValue = true,
  tone,
  warningAt = 0.75,
  dangerAt = 0.9,
  size = "md",
  "aria-label": ariaLabel,
  className,
}: MeterProps) {
  const labelId = useId().replace(/:/g, "");
  const clamped = Math.min(max, Math.max(min, value));
  const ratio = max > min ? (clamped - min) / (max - min) : 0;
  const resolvedTone: MeterTone =
    tone ??
    (ratio >= dangerAt ? "danger" : ratio >= warningAt ? "warning" : "accent");
  const percent = Math.round(ratio * 100);
  return (
    <div
      data-slot="meter"
      data-tone={resolvedTone}
      className={cn(
        "flex w-full flex-col gap-1.5 font-[family-name:var(--pixoui-font-sans)]",
        className,
      )}
    >
      {label != null || showValue ? (
        <div className="flex items-baseline justify-between gap-3">
          {label != null ? (
            <span
              id={`pixoui-meter-${labelId}`}
              className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]"
            >
              {label}
            </span>
          ) : (
            <span />
          )}
          {showValue ? (
            <span
              data-slot="meter-value"
              className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
            >
              {valueText ?? `${percent}%`}
            </span>
          ) : null}
        </div>
      ) : null}
      {/* biome-ignore lint/a11y/useSemanticElements: custom token-styled track; native <meter> cannot take these styles cross-browser */}
      <div
        role="meter"
        data-slot="meter-track"
        aria-label={ariaLabel}
        aria-labelledby={
          label != null && !ariaLabel ? `pixoui-meter-${labelId}` : undefined
        }
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamped}
        aria-valuetext={
          typeof valueText === "string" ? valueText : `${percent}%`
        }
        className={cn(
          "w-full overflow-hidden rounded-full bg-[var(--pixoui-fill-soft)]",
          size === "sm" ? "h-1.5" : "h-2",
        )}
      >
        <div
          data-slot="meter-fill"
          aria-hidden="true"
          style={{ width: `${percent}%` }}
          className={cn(
            "h-full rounded-full",
            fillTone[resolvedTone],
            "motion-safe:transition-[width] motion-safe:duration-[var(--pixoui-duration-arrive)] motion-safe:ease-[var(--pixoui-ease-out)]",
          )}
        />
      </div>
    </div>
  );
}
