"use client";

import type { ReactNode } from "react";
import { useId } from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { cn } from "./lib/cn";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { formatUsageValue } from "./usage-meter";

export type ContextSegmentTone =
  "accent" | "info" | "success" | "warning" | "danger" | "neutral";

export interface ContextWindowSegment {
  id?: string;
  label: ReactNode;
  tokens: number;
  /** Segment colour. Defaults to a rotating palette by position. */
  tone?: ContextSegmentTone;
}

export type ContextWindowTone = "accent" | "warning" | "danger";

export interface ContextWindowProps {
  used: number;
  total: number;
  /**
   * Per-part usage drawn as a stacked bar/ring plus legend. Segments
   * should sum to `used`; any shortfall shows as an "Other" segment.
   */
  segments?: ContextWindowSegment[];
  /** "bar" (stacked track) or "ring" (arc with the percent centred). */
  variant?: "bar" | "ring";
  label?: ReactNode;
  /** Unit noun shown after the amounts. Default "tokens". */
  unit?: string;
  /** Fraction (0–1) at/above which tone becomes warning. Default 0.75. */
  warningAt?: number;
  /** Fraction (0–1) at/above which tone becomes danger. Default 0.9. */
  dangerAt?: number;
  warningLabel?: ReactNode;
  dangerLabel?: ReactNode;
  /** Legend under/beside the visual when segments are given. Default true. */
  showLegend?: boolean;
  /** Breakdown popover button when segments are given. Default true. */
  showBreakdown?: boolean;
  breakdownLabel?: ReactNode;
  className?: string;
}

const segmentFill: Record<ContextSegmentTone, string> = {
  accent: "bg-[var(--pixoui-accent)]",
  info: "bg-[var(--pixoui-info)]",
  success: "bg-[var(--pixoui-success)]",
  warning: "bg-[var(--pixoui-warning)]",
  danger: "bg-[var(--pixoui-danger)]",
  neutral: "bg-[var(--pixoui-text-secondary)]",
};

const segmentStroke: Record<ContextSegmentTone, string> = {
  accent: "stroke-[var(--pixoui-accent)]",
  info: "stroke-[var(--pixoui-info)]",
  success: "stroke-[var(--pixoui-success)]",
  warning: "stroke-[var(--pixoui-warning)]",
  danger: "stroke-[var(--pixoui-danger)]",
  neutral: "stroke-[var(--pixoui-text-secondary)]",
};

const toneText: Record<ContextWindowTone, string> = {
  accent: "text-[var(--pixoui-foreground)]",
  warning: "text-[var(--pixoui-warning-strong)]",
  danger: "text-[var(--pixoui-danger-strong)]",
};

const palette: ContextSegmentTone[] = [
  "accent",
  "info",
  "success",
  "warning",
  "neutral",
  "danger",
];

/** Original chevron glyph (own drawing, currentColor). */
function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="m6 9.5 6 6 6-6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface ResolvedSegment {
  key: string;
  label: ReactNode;
  tokens: number;
  tone: ContextSegmentTone;
  /** Share of the window, 0–1, after clamping the running total. */
  share: number;
  /** Cumulative share before this segment, 0–1. */
  offset: number;
}

/**
 * Context-window budget: used/total tokens as a stacked bar or ring,
 * per-segment legend, warning/danger threshold tones (75% / 90% by
 * default) with threshold ticks on the bar, and a breakdown popover.
 */
export function ContextWindow({
  used,
  total,
  segments,
  variant = "bar",
  label = "Context window",
  unit = "tokens",
  warningAt = 0.75,
  dangerAt = 0.9,
  warningLabel = "Near limit",
  dangerLabel = "Almost full",
  showLegend = true,
  showBreakdown = true,
  breakdownLabel = "Breakdown",
  className,
}: ContextWindowProps) {
  const baseId = useId().replace(/:/g, "");
  const labelId = `pixoui-context-label-${baseId}`;
  const legendId = `pixoui-context-legend-${baseId}`;

  const safeTotal = Math.max(total, 0);
  const safeUsed = Math.max(used, 0);
  const ratio = safeTotal > 0 ? safeUsed / safeTotal : 0;
  const percent = Math.round(ratio * 100);
  const tone: ContextWindowTone =
    ratio >= dangerAt ? "danger" : ratio >= warningAt ? "warning" : "accent";
  const remaining = Math.max(safeTotal - safeUsed, 0);
  const valueText = `${formatUsageValue(safeUsed)} of ${formatUsageValue(safeTotal)} ${unit} used (${percent}%)`;

  const hasSegments = segments !== undefined && segments.length > 0;
  const resolved: ResolvedSegment[] = [];
  if (hasSegments) {
    let cumulative = 0;
    segments.forEach((segment, index) => {
      const rawShare =
        safeTotal > 0 ? Math.max(segment.tokens, 0) / safeTotal : 0;
      const share = Math.min(rawShare, Math.max(1 - cumulative, 0));
      resolved.push({
        key: segment.id ?? `segment-${index}`,
        label: segment.label,
        tokens: segment.tokens,
        tone: segment.tone ?? palette[index % palette.length],
        share,
        offset: cumulative,
      });
      cumulative += share;
    });
    // Usage the segments do not account for still shows on the track.
    const accounted = segments.reduce(
      (sum, segment) => sum + Math.max(segment.tokens, 0),
      0,
    );
    if (accounted < safeUsed && cumulative < 1) {
      const share = Math.min(
        (safeUsed - accounted) / (safeTotal || 1),
        1 - cumulative,
      );
      if (share > 0) {
        resolved.push({
          key: "other",
          label: "Other",
          tokens: safeUsed - accounted,
          tone: "neutral",
          share,
          offset: cumulative,
        });
      }
    }
  }

  const legend =
    hasSegments && showLegend ? (
      <ul
        id={legendId}
        data-slot="context-window-legend"
        className="flex flex-col gap-1"
      >
        {resolved.map((segment) => (
          <li
            key={segment.key}
            data-slot="context-window-legend-item"
            className="flex items-baseline gap-2 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]"
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-2 shrink-0 translate-y-px rounded-full",
                segmentFill[segment.tone],
              )}
            />
            <span className="min-w-0 flex-1 truncate text-[var(--pixoui-text-secondary)]">
              {segment.label}
            </span>
            <span className="shrink-0 tabular-nums text-[var(--pixoui-foreground)]">
              {formatUsageValue(segment.tokens)}
              <span className="text-[var(--pixoui-text-muted)]">
                {" "}
                ({Math.round(segment.share * 100)}%)
              </span>
            </span>
          </li>
        ))}
      </ul>
    ) : null;

  const breakdown =
    hasSegments && showBreakdown ? (
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="xs"
            iconEnd={<ChevronIcon />}
            data-slot="context-window-breakdown-trigger"
          >
            {breakdownLabel}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-64"
          aria-label={
            typeof breakdownLabel === "string" ? breakdownLabel : undefined
          }
        >
          <ul
            data-slot="context-window-breakdown"
            className="flex flex-col gap-1.5"
          >
            {resolved.map((segment) => (
              <li
                key={segment.key}
                className="flex items-baseline justify-between gap-3 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]"
              >
                <span className="flex min-w-0 items-baseline gap-2">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      segmentFill[segment.tone],
                    )}
                  />
                  <span className="truncate text-[var(--pixoui-text-secondary)]">
                    {segment.label}
                  </span>
                </span>
                <span className="shrink-0 tabular-nums text-[var(--pixoui-foreground)]">
                  {segment.tokens.toLocaleString()} {unit}
                  <span className="text-[var(--pixoui-text-muted)]">
                    {" "}
                    ({Math.round(segment.share * 100)}%)
                  </span>
                </span>
              </li>
            ))}
            <li className="flex items-baseline justify-between gap-3 border-t border-[var(--pixoui-border-subtle)] pt-1.5 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]">
              <span className="text-[var(--pixoui-text-secondary)]">
                Remaining
              </span>
              <span className="shrink-0 tabular-nums text-[var(--pixoui-foreground)]">
                {remaining.toLocaleString()} {unit}
              </span>
            </li>
          </ul>
        </PopoverContent>
      </Popover>
    ) : null;

  const header = (
    <div className="flex items-baseline gap-2">
      <span
        id={labelId}
        data-slot="context-window-label"
        className="min-w-0 truncate text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]"
      >
        {label}
      </span>
      {tone !== "accent" ? (
        <Badge tone={tone} size="sm" dot>
          {tone === "danger" ? dangerLabel : warningLabel}
        </Badge>
      ) : null}
      <span className="flex-1" />
      <span
        data-slot="context-window-percent"
        className={cn(
          "shrink-0 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)] tabular-nums",
          toneText[tone],
        )}
      >
        {percent}%
      </span>
    </div>
  );

  const amounts = (
    <p
      data-slot="context-window-amounts"
      className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
    >
      {formatUsageValue(safeUsed)} / {formatUsageValue(safeTotal)} {unit}
      {" · "}
      {formatUsageValue(remaining)} left
    </p>
  );

  const meterProps = {
    role: "meter" as const,
    "aria-labelledby": labelId,
    "aria-describedby": legend ? legendId : undefined,
    "aria-valuemin": 0,
    "aria-valuemax": safeTotal,
    "aria-valuenow": Math.min(safeUsed, safeTotal),
    "aria-valuetext": valueText,
  };

  if (variant === "ring") {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const arcs: ResolvedSegment[] = hasSegments
      ? resolved
      : [
          {
            key: "used",
            label,
            tokens: safeUsed,
            tone,
            share: Math.min(ratio, 1),
            offset: 0,
          },
        ];
    return (
      <div
        data-slot="context-window"
        data-variant="ring"
        data-tone={tone}
        className={cn(
          "flex w-full flex-col gap-2 font-[family-name:var(--pixoui-font-sans)]",
          className,
        )}
      >
        {header}
        <div className="flex items-start gap-4">
          <div
            {...meterProps}
            data-slot="context-window-ring"
            className="relative size-24 shrink-0"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 96 96"
              className="size-full -rotate-90"
            >
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                strokeWidth="10"
                className="stroke-[var(--pixoui-fill-soft)]"
              />
              {arcs
                .filter((arc) => arc.share > 0)
                .map((arc) => (
                  <circle
                    key={arc.key}
                    data-slot="context-window-ring-segment"
                    cx="48"
                    cy="48"
                    r={radius}
                    fill="none"
                    strokeWidth="10"
                    strokeDasharray={`${arc.share * circumference} ${circumference}`}
                    strokeDashoffset={-arc.offset * circumference}
                    className={cn(
                      segmentStroke[arc.tone],
                      "motion-safe:transition-[stroke-dasharray,stroke-dashoffset] motion-safe:duration-[var(--pixoui-duration-arrive)] motion-safe:ease-[var(--pixoui-ease-out)]",
                    )}
                  />
                ))}
            </svg>
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-0 flex items-center justify-center text-[length:var(--pixoui-text-subheading)] leading-[var(--pixoui-leading-subheading)] font-[var(--pixoui-weight-medium)] tabular-nums",
                toneText[tone],
              )}
            >
              {percent}%
            </span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {amounts}
            {legend}
            {breakdown ? <div className="flex">{breakdown}</div> : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-slot="context-window"
      data-variant="bar"
      data-tone={tone}
      className={cn(
        "flex w-full flex-col gap-2 font-[family-name:var(--pixoui-font-sans)]",
        className,
      )}
    >
      {header}
      <div
        {...meterProps}
        data-slot="context-window-track"
        className="relative flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--pixoui-fill-soft)]"
      >
        {hasSegments ? (
          resolved.map((segment) => (
            <span
              key={segment.key}
              data-slot="context-window-segment"
              data-tone={segment.tone}
              aria-hidden="true"
              title={
                typeof segment.label === "string"
                  ? `${segment.label}: ${formatUsageValue(segment.tokens)} ${unit}`
                  : undefined
              }
              style={{ width: `${segment.share * 100}%` }}
              className={cn(
                "h-full shrink-0",
                segmentFill[segment.tone],
                "motion-safe:transition-[width] motion-safe:duration-[var(--pixoui-duration-arrive)] motion-safe:ease-[var(--pixoui-ease-out)]",
              )}
            />
          ))
        ) : (
          <span
            data-slot="context-window-segment"
            data-tone={tone}
            aria-hidden="true"
            style={{ width: `${Math.min(ratio, 1) * 100}%` }}
            className={cn(
              "h-full shrink-0 rounded-full",
              segmentFill[tone],
              "motion-safe:transition-[width] motion-safe:duration-[var(--pixoui-duration-arrive)] motion-safe:ease-[var(--pixoui-ease-out)]",
            )}
          />
        )}
        {[warningAt, dangerAt]
          .filter((threshold) => threshold > 0 && threshold < 1)
          .map((threshold) => (
            <span
              key={threshold}
              data-slot="context-window-threshold"
              aria-hidden="true"
              style={{ left: `${threshold * 100}%` }}
              className="absolute inset-y-0 w-px bg-[var(--pixoui-background)] opacity-70"
            />
          ))}
      </div>
      <div className="flex items-center justify-between gap-2">
        {amounts}
        {breakdown}
      </div>
      {legend}
    </div>
  );
}
