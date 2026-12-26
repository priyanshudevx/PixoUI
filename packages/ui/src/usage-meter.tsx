"use client";

import type { ReactNode } from "react";
import { Button } from "./button";
import { cn } from "./lib/cn";
import { Meter } from "./meter";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface UsageBreakdownItem {
  label: ReactNode;
  value: number;
}

export interface UsageMeterProps {
  used: number;
  limit: number;
  /** Unit noun shown after the amounts, e.g. "tokens" or "credits". */
  unit?: string;
  label?: ReactNode;
  /** Pre-formatted cost, e.g. "$0.42". Shown after the amounts. */
  cost?: string;
  /** Per-part usage, revealed in a popover from a Breakdown button. */
  breakdown?: UsageBreakdownItem[];
  breakdownLabel?: ReactNode;
  /** Fraction (0–1) at/above which tone becomes warning. Default 0.75. */
  warningAt?: number;
  /** Fraction (0–1) at/above which tone becomes danger. Default 0.9. */
  dangerAt?: number;
  className?: string;
}

/** Compact amount: 950 → "950", 1200 → "1.2k", 2_500_000 → "2.5M". */
export function formatUsageValue(value: number): string {
  const abs = Math.abs(value);
  const trim = (scaled: number) => scaled.toFixed(1).replace(/\.0$/, "");
  if (abs >= 1_000_000_000) return `${trim(value / 1_000_000_000)}B`;
  if (abs >= 1_000_000) return `${trim(value / 1_000_000)}M`;
  if (abs >= 1_000) return `${trim(value / 1_000)}k`;
  return String(Math.round(value));
}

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

/**
 * Token/credit budget meter built on Meter (threshold tones included),
 * with an optional cost and a breakdown popover.
 */
export function UsageMeter({
  used,
  limit,
  unit = "tokens",
  label = "Usage",
  cost,
  breakdown,
  breakdownLabel = "Breakdown",
  warningAt,
  dangerAt,
  className,
}: UsageMeterProps) {
  const percent = limit > 0 ? Math.round((used / limit) * 100) : 0;
  const valueText = `${formatUsageValue(used)} / ${formatUsageValue(limit)} ${unit} (${percent}%)${cost ? ` · ${cost}` : ""}`;
  const hasBreakdown = breakdown !== undefined && breakdown.length > 0;
  const breakdownTotal = hasBreakdown
    ? breakdown.reduce((sum, item) => sum + item.value, 0)
    : 0;

  return (
    <div
      data-slot="usage-meter"
      className={cn(
        "flex w-full flex-col gap-1.5 font-[family-name:var(--pixoui-font-sans)]",
        className,
      )}
    >
      <Meter
        label={label}
        value={used}
        max={limit}
        valueText={valueText}
        warningAt={warningAt}
        dangerAt={dangerAt}
      />
      {hasBreakdown ? (
        <div className="flex justify-end">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="xs"
                iconEnd={<ChevronIcon />}
                data-slot="usage-meter-breakdown-trigger"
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
                data-slot="usage-meter-breakdown"
                className="flex flex-col gap-1.5"
              >
                {breakdown.map((item, index) => (
                  <li
                    // biome-ignore lint/suspicious/noArrayIndexKey: breakdown rows are static per render and labels may repeat
                    key={index}
                    className="flex items-baseline justify-between gap-3 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]"
                  >
                    <span className="min-w-0 truncate text-[var(--pixoui-text-secondary)]">
                      {item.label}
                    </span>
                    <span className="shrink-0 tabular-nums text-[var(--pixoui-foreground)]">
                      {formatUsageValue(item.value)} {unit}
                      {breakdownTotal > 0 ? (
                        <span className="text-[var(--pixoui-text-muted)]">
                          {" "}
                          ({Math.round((item.value / breakdownTotal) * 100)}%)
                        </span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            </PopoverContent>
          </Popover>
        </div>
      ) : null}
    </div>
  );
}
