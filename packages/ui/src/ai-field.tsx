"use client";

import type { KeyboardEvent, ReactNode, Ref } from "react";
import { useState } from "react";
import { Button } from "./button";
import { cn } from "./lib/cn";

/** Original sparkle glyph (own drawing, currentColor). */
function SparkleGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M11 3.5 12.9 9.6 19 11.5l-6.1 1.9L11 19.5 9.1 13.4 3 11.5l6.1-1.9Z"
        fill="currentColor"
      />
      <path
        d="m18.5 15.5.8 2.7 2.7.8-2.7.8-.8 2.7-.8-2.7-2.7-.8 2.7-.8Z"
        fill="currentColor"
        opacity="0.65"
      />
    </svg>
  );
}

export interface AIFieldProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called with the current value when the action runs (click or Enter). */
  onGenerate?: (value: string) => void;
  /** Action button label. Defaults to "Generate". */
  label?: ReactNode;
  /** Label shown on the button while loading. Defaults to `label`. */
  loadingLabel?: ReactNode;
  /**
   * While loading the field is `aria-busy`, a shimmer overlays it (static
   * under reduced motion), the input is read-only and the action is inert.
   */
  loading?: boolean;
  disabled?: boolean;
  placeholder?: string;
  "aria-label"?: string;
  id?: string;
  name?: string;
  ref?: Ref<HTMLInputElement>;
  className?: string;
  inputClassName?: string;
}

/**
 * Text field with an inline AI action button. The parent owns the async
 * work: flip `loading` while generating, then write the result back
 * through `value`/`onValueChange`.
 */
export function AIField({
  value,
  defaultValue = "",
  onValueChange,
  onGenerate,
  label = "Generate",
  loadingLabel,
  loading = false,
  disabled = false,
  placeholder = "Describe what to write…",
  "aria-label": ariaLabel = "AI field",
  id,
  name,
  ref,
  className,
  inputClassName,
}: AIFieldProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const current = value !== undefined ? value : uncontrolled;

  const setValue = (next: string) => {
    if (value === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  const generate = () => {
    if (disabled || loading) return;
    onGenerate?.(current);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    generate();
  };

  return (
    <div
      data-slot="ai-field"
      data-loading={loading || undefined}
      data-disabled={disabled || undefined}
      aria-busy={loading || undefined}
      className={cn(
        "relative flex h-[var(--pixoui-control-lg)] w-full min-w-0 items-center gap-1.5 ps-3.5 pe-1.5",
        "overflow-hidden rounded-[var(--pixoui-radius-field)] bg-[var(--pixoui-field)]",
        "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)]",
        "leading-[var(--pixoui-leading-body)] text-[var(--pixoui-foreground)]",
        "shadow-[inset_0_0_0_1px_var(--pixoui-border)]",
        "hover:shadow-[inset_0_0_0_1px_var(--pixoui-border-strong)]",
        "has-[:focus-visible]:shadow-[inset_0_0_0_1px_var(--pixoui-accent),0_0_0_2px_var(--pixoui-accent-subtle)]",
        "motion-safe:transition-[box-shadow,background-color] motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
        disabled && "opacity-[var(--pixoui-disabled-opacity)]",
        className,
      )}
    >
      {loading ? (
        <span
          data-slot="ai-field-shimmer"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,transparent,var(--pixoui-accent-subtle),transparent)] motion-safe:animate-pulse"
        />
      ) : null}
      <input
        ref={ref}
        data-slot="ai-field-input"
        type="text"
        id={id}
        name={name}
        value={current}
        disabled={disabled}
        readOnly={loading}
        placeholder={placeholder}
        aria-label={ariaLabel}
        aria-busy={loading || undefined}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        className={cn(
          "relative h-full min-w-0 flex-1 bg-transparent outline-none",
          "placeholder:text-[var(--pixoui-text-faint)]",
          "disabled:cursor-not-allowed",
          inputClassName,
        )}
      />
      <Button
        data-slot="ai-field-action"
        variant="subtle"
        size="sm"
        disabled={disabled}
        loading={loading}
        loadingLabel={loadingLabel}
        icon={<SparkleGlyph />}
        onClick={generate}
        className="relative"
      >
        {label}
      </Button>
    </div>
  );
}
