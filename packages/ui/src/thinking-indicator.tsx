"use client";

import { useEffect, useState } from "react";
import { cn } from "./lib/cn";

export type ThinkingIndicatorVariant = "dots" | "orb";

export interface ThinkingIndicatorProps {
  /** "dots": three pulsing dots. "orb": a soft glowing sphere. Defaults to "dots". */
  variant?: ThinkingIndicatorVariant;
  /** Accessible status label. Defaults to "Thinking". */
  label?: string;
  /**
   * Optional rotating visible labels (e.g. ["Reading", "Planning",
   * "Writing"]). Rotation is visual only: the accessible name stays
   * `label`, so screen readers are not spammed every interval. Rotation
   * also stops under prefers-reduced-motion.
   */
  labels?: string[];
  /** How long each rotating label stays, in ms. Defaults to 2400. */
  labelIntervalMs?: number;
  /** Show the label text next to the indicator. Defaults to true. */
  showLabel?: boolean;
  size?: "sm" | "md";
  className?: string;
}

function Dots({ size }: { size: "sm" | "md" }) {
  return (
    <span
      data-slot="thinking-indicator-dots"
      aria-hidden="true"
      className="inline-flex items-center gap-1"
    >
      {[0, 1, 2].map((index) => (
        <span
          key={index}
          data-slot="thinking-indicator-dot"
          style={{ animationDelay: `${index * 180}ms` }}
          className={cn(
            "animate-pulse rounded-full bg-[var(--pixoui-text-muted)] motion-reduce:animate-none",
            size === "sm" ? "size-1" : "size-1.5",
          )}
        />
      ))}
    </span>
  );
}

function Orb({ size }: { size: "sm" | "md" }) {
  return (
    <span
      data-slot="thinking-indicator-orb"
      aria-hidden="true"
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        size === "sm" ? "size-3" : "size-4",
      )}
    >
      <span className="absolute inset-0 animate-ping rounded-full bg-[var(--pixoui-accent)] opacity-30 motion-reduce:animate-none" />
      <span className="relative size-full animate-pulse rounded-full bg-[radial-gradient(circle_at_35%_35%,var(--pixoui-accent-subtle),var(--pixoui-accent)_75%)] motion-reduce:animate-none" />
    </span>
  );
}

/**
 * "Assistant is thinking" indicator with role="status". All motion (dot
 * pulse, orb glow, label rotation) holds still under reduced motion.
 */
export function ThinkingIndicator({
  variant = "dots",
  label = "Thinking",
  labels,
  labelIntervalMs = 2400,
  showLabel = true,
  size = "md",
  className,
}: ThinkingIndicatorProps) {
  const rotating = labels != null && labels.length > 1;
  const [labelIndex, setLabelIndex] = useState(0);

  useEffect(() => {
    if (!rotating) return;
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = setInterval(() => {
      setLabelIndex((index) => (index + 1) % (labels?.length ?? 1));
    }, labelIntervalMs);
    return () => clearInterval(timer);
  }, [rotating, labels, labelIntervalMs]);

  const visibleLabel = rotating
    ? labels[labelIndex % labels.length]
    : (labels?.[0] ?? label);

  return (
    <span
      data-slot="thinking-indicator"
      data-variant={variant}
      role="status"
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-2",
        "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
        "text-[var(--pixoui-text-secondary)]",
        className,
      )}
    >
      {variant === "orb" ? <Orb size={size} /> : <Dots size={size} />}
      {showLabel ? (
        <span data-slot="thinking-indicator-label" aria-hidden="true">
          {visibleLabel}
        </span>
      ) : null}
    </span>
  );
}
