"use client";

import type { ChangeEvent, KeyboardEvent } from "react";
import { useRef, useState } from "react";
import { Input, type InputProps } from "./input";
import { cn } from "./lib/cn";

/** Original magnifier glyph (own drawing, currentColor). */
function SearchGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
      <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="m10.5 10.5 3 3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Original clear glyph (own drawing, currentColor). */
function ClearGlyph() {
  return (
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
  );
}

export interface SearchFieldProps
  extends Omit<InputProps, "type" | "prefix" | "suffix" | "status"> {
  /** Called after the value is cleared (button or Escape). */
  onClear?: () => void;
  clearLabel?: string;
}

/**
 * Search input built on Input: leading search glyph, a clear button while
 * there is text, and Escape clears. Works controlled and uncontrolled.
 */
export function SearchField({
  value,
  defaultValue,
  onChange,
  onClear,
  onKeyDown,
  clearLabel = "Clear search",
  disabled,
  placeholder = "Search",
  inputClassName,
  ...props
}: SearchFieldProps) {
  const [uncontrolled, setUncontrolled] = useState(
    defaultValue !== undefined ? String(defaultValue) : "",
  );
  const inputRef = useRef<HTMLInputElement | null>(null);
  const current = value !== undefined ? String(value) : uncontrolled;
  const hasText = current.length > 0;

  const emitChange = (next: string) => {
    if (value === undefined) setUncontrolled(next);
    if (onChange && inputRef.current) {
      // Hand controlled parents a change event carrying the cleared value.
      const target = inputRef.current;
      onChange({
        target: { ...target, value: next },
        currentTarget: { ...target, value: next },
      } as ChangeEvent<HTMLInputElement>);
    }
  };

  const clear = () => {
    emitChange("");
    onClear?.();
    inputRef.current?.focus();
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (value === undefined) setUncontrolled(event.target.value);
    onChange?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && hasText) {
      event.preventDefault();
      clear();
    }
    onKeyDown?.(event);
  };

  return (
    <Input
      ref={inputRef}
      type="search"
      data-slot="search-field"
      value={current}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      disabled={disabled}
      placeholder={placeholder}
      prefix={<SearchGlyph />}
      suffix={
        hasText && !disabled ? (
          <button
            type="button"
            data-slot="search-clear"
            aria-label={clearLabel}
            onClick={clear}
            className={cn(
              "flex size-5 cursor-pointer items-center justify-center rounded-full",
              "bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-secondary)]",
              "hover:bg-[var(--pixoui-control-hover)] hover:text-[var(--pixoui-foreground)]",
              "motion-safe:transition-colors motion-safe:duration-[var(--pixoui-duration-hover-in)]",
              "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
            )}
          >
            <ClearGlyph />
          </button>
        ) : undefined
      }
      inputClassName={cn(
        "[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden",
        inputClassName,
      )}
      {...props}
    />
  );
}
