"use client";

import { useState } from "react";
import { Input, type InputProps } from "./input";
import { cn } from "./lib/cn";

/** Original eye glyph (own drawing, currentColor). */
function EyeGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-4">
      <path
        d="M1.5 8c1.6-2.7 3.9-4 6.5-4s4.9 1.3 6.5 4c-1.6 2.7-3.9 4-6.5 4S3.1 10.7 1.5 8Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/** Original eye-off glyph (own drawing, currentColor). */
function EyeOffGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="size-4">
      <path
        d="M3 3.5c1.4-.9 3.1-1.4 5-1.4 2.6 0 4.9 1.3 6.5 4a9.6 9.6 0 0 1-2.2 2.5M13 12.5c-1.4.9-3.1 1.4-5 1.4-2.6 0-4.9-1.3-6.5-4a9.6 9.6 0 0 1 2.2-2.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m2.5 2.5 11 11"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface SecretFieldProps
  extends Omit<InputProps, "type" | "suffix" | "status"> {
  showLabel?: string;
  hideLabel?: string;
  /** Start revealed. Defaults to hidden. */
  defaultVisible?: boolean;
  onVisibilityChange?: (visible: boolean) => void;
}

/** Password-style input with a show/hide toggle, built on Input. */
export function SecretField({
  showLabel = "Show password",
  hideLabel = "Hide password",
  defaultVisible = false,
  onVisibilityChange,
  disabled,
  autoComplete = "current-password",
  ...props
}: SecretFieldProps) {
  const [visible, setVisible] = useState(defaultVisible);
  const toggle = () => {
    const next = !visible;
    setVisible(next);
    onVisibilityChange?.(next);
  };
  return (
    <Input
      type={visible ? "text" : "password"}
      data-slot="secret-field"
      data-visible={visible || undefined}
      disabled={disabled}
      autoComplete={autoComplete}
      suffix={
        <button
          type="button"
          data-slot="secret-toggle"
          aria-label={visible ? hideLabel : showLabel}
          aria-pressed={visible}
          disabled={disabled}
          onClick={toggle}
          className={cn(
            "flex size-6 cursor-pointer items-center justify-center rounded-full",
            "text-[var(--pixoui-text-muted)] hover:bg-[var(--pixoui-fill-soft)] hover:text-[var(--pixoui-foreground)]",
            "motion-safe:transition-colors motion-safe:duration-[var(--pixoui-duration-hover-in)]",
            "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
            "disabled:cursor-not-allowed disabled:opacity-[var(--pixoui-disabled-opacity)]",
          )}
        >
          {visible ? <EyeOffGlyph /> : <EyeGlyph />}
        </button>
      }
      {...props}
    />
  );
}
