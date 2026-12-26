"use client";

import type { KeyboardEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { cn } from "./lib/cn";

/** Original pencil glyph (own drawing, currentColor). */
function PencilGlyph() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="size-3.5"
    >
      <path
        d="M10.8 2.7a1.6 1.6 0 0 1 2.5 2.5L6 12.5l-3.2.7.7-3.2 7.3-7.3Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="m9.3 4.2 2.5 2.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export interface InlineEditProps {
  value: string;
  onCommit: (value: string) => void;
  onCancel?: () => void;
  /** Commit when the input loses focus. Defaults to true. */
  commitOnBlur?: boolean;
  /** Shown in view mode when the value is empty. */
  placeholder?: string;
  disabled?: boolean;
  /** Accessible name for the edit affordance, e.g. "Edit project name". */
  editLabel?: string;
  "aria-label"?: string;
  className?: string;
  inputClassName?: string;
}

/**
 * Click-to-edit text. Enter commits, Escape cancels, blur commits
 * (unless commitOnBlur is false, then blur cancels).
 */
export function InlineEdit({
  value,
  onCommit,
  onCancel,
  commitOnBlur = true,
  placeholder = "Add text",
  disabled = false,
  editLabel,
  "aria-label": ariaLabel,
  className,
  inputClassName,
}: InlineEditProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | null>(null);
  // Guards blur firing after Enter/Escape already settled the edit.
  const settledRef = useRef(false);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const startEditing = () => {
    if (disabled) return;
    settledRef.current = false;
    setDraft(value);
    setEditing(true);
  };

  const commit = () => {
    if (settledRef.current) return;
    settledRef.current = true;
    setEditing(false);
    if (draft !== value) onCommit(draft);
  };

  const cancel = () => {
    if (settledRef.current) return;
    settledRef.current = true;
    setDraft(value);
    setEditing(false);
    onCancel?.();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancel();
    }
  };

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="text"
        data-slot="inline-edit-input"
        aria-label={ariaLabel ?? editLabel}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => (commitOnBlur ? commit() : cancel())}
        className={cn(
          "min-w-0 rounded-[var(--pixoui-radius-row)] bg-[var(--pixoui-field)] px-2 py-1",
          "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)]",
          "leading-[var(--pixoui-leading-body)] text-[var(--pixoui-foreground)] outline-none",
          "shadow-[inset_0_0_0_1px_var(--pixoui-accent),0_0_0_2px_var(--pixoui-accent-subtle)]",
          inputClassName,
        )}
      />
    );
  }

  const isEmpty = value.length === 0;
  const visibleText = isEmpty ? placeholder : value;
  // Label-in-name (WCAG 2.5.3): the accessible name must contain the
  // visible text, so "Edit project name" alone is not enough.
  const accessibleName = editLabel
    ? `${editLabel}: ${visibleText}`
    : ariaLabel
      ? `Edit ${ariaLabel}: ${visibleText}`
      : undefined;
  return (
    <button
      type="button"
      data-slot="inline-edit"
      data-empty={isEmpty || undefined}
      disabled={disabled}
      aria-label={accessibleName}
      onClick={startEditing}
      className={cn(
        "group inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-[var(--pixoui-radius-row)] px-2 py-1 text-start",
        "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)]",
        "leading-[var(--pixoui-leading-body)]",
        isEmpty
          ? "text-[var(--pixoui-text-faint)]"
          : "text-[var(--pixoui-foreground)]",
        "hover:bg-[var(--pixoui-fill-soft)]",
        "motion-safe:transition-colors motion-safe:duration-[var(--pixoui-duration-hover-in)]",
        "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
        "disabled:cursor-not-allowed disabled:opacity-[var(--pixoui-disabled-opacity)] disabled:hover:bg-transparent",
        className,
      )}
    >
      <span className="min-w-0 truncate">{isEmpty ? placeholder : value}</span>
      <span
        data-slot="inline-edit-affordance"
        className="shrink-0 text-[var(--pixoui-text-muted)] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:transition-opacity"
      >
        <PencilGlyph />
      </span>
    </button>
  );
}
