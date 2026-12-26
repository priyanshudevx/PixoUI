"use client";

import type { KeyboardEvent, ReactNode, Ref } from "react";
import { useRef, useState } from "react";
import { Chip } from "./chip";
import { IconButton } from "./icon-button";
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

/** Original send glyph (own drawing, currentColor). */
function SendGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 19.5v-15m0 0-6.25 6.25M12 4.5l6.25 6.25"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type PromptSuggestionBehavior = "submit" | "fill";

export interface PromptInputProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called with the trimmed prompt on Enter, send click, or suggestion submit. */
  onSubmit?: (text: string) => void;
  placeholder?: string;
  /** Suggestion chips rendered under the input. */
  suggestions?: string[];
  /** Called with the clicked suggestion, whichever behavior is chosen. */
  onSuggestion?: (suggestion: string) => void;
  /**
   * What a suggestion click does. `submit` (default) fills and submits it;
   * `fill` only puts it in the input and focuses it for editing.
   */
  suggestionBehavior?: PromptSuggestionBehavior;
  /** Leading icon slot. Defaults to a sparkle; pass `null` to hide it. */
  leadingIcon?: ReactNode;
  disabled?: boolean;
  /** Clear the input after a successful submit. Defaults to true. */
  clearOnSubmit?: boolean;
  sendLabel?: string;
  "aria-label"?: string;
  id?: string;
  name?: string;
  ref?: Ref<HTMLInputElement>;
  className?: string;
  inputClassName?: string;
}

/**
 * Compact one-line prompt field with a send button and optional
 * suggestion chips. Enter submits (IME composition is respected).
 */
export function PromptInput({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  placeholder = "Ask anything…",
  suggestions,
  onSuggestion,
  suggestionBehavior = "submit",
  leadingIcon,
  disabled = false,
  clearOnSubmit = true,
  sendLabel = "Send prompt",
  "aria-label": ariaLabel = "Prompt",
  id,
  name,
  ref,
  className,
  inputClassName,
}: PromptInputProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const current = value !== undefined ? value : uncontrolled;
  const canSend = !disabled && current.trim().length > 0;

  const setValue = (next: string) => {
    if (value === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  const submit = (text: string) => {
    const trimmed = text.trim();
    if (disabled || trimmed.length === 0) return;
    onSubmit?.(trimmed);
    if (clearOnSubmit) setValue("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    submit(current);
  };

  const handleSuggestion = (suggestion: string) => {
    onSuggestion?.(suggestion);
    if (suggestionBehavior === "fill") {
      setValue(suggestion);
      inputRef.current?.focus();
      return;
    }
    setValue(suggestion);
    submit(suggestion);
  };

  return (
    <div
      data-slot="prompt-input"
      data-disabled={disabled || undefined}
      className={cn("flex w-full min-w-0 flex-col gap-2", className)}
    >
      <div
        data-slot="prompt-input-control"
        className={cn(
          "flex h-[var(--pixoui-control-lg)] w-full min-w-0 items-center gap-1.5 ps-3.5 pe-1.5",
          "rounded-[var(--pixoui-radius-field)] bg-[var(--pixoui-field)]",
          "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)]",
          "leading-[var(--pixoui-leading-body)] text-[var(--pixoui-foreground)]",
          "shadow-[inset_0_0_0_1px_var(--pixoui-border)]",
          "hover:shadow-[inset_0_0_0_1px_var(--pixoui-border-strong)]",
          "has-[:focus-visible]:shadow-[inset_0_0_0_1px_var(--pixoui-accent),0_0_0_2px_var(--pixoui-accent-subtle)]",
          "motion-safe:transition-[box-shadow,background-color] motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
          disabled && "opacity-[var(--pixoui-disabled-opacity)]",
        )}
      >
        {leadingIcon !== null ? (
          <span
            data-slot="prompt-input-leading"
            className="flex shrink-0 items-center text-[var(--pixoui-accent-strong)] [&_svg]:size-[var(--pixoui-icon-md)] [&_svg]:shrink-0"
          >
            {leadingIcon ?? <SparkleGlyph />}
          </span>
        ) : null}
        <input
          ref={(node) => {
            inputRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          data-slot="prompt-input-field"
          type="text"
          id={id}
          name={name}
          value={current}
          disabled={disabled}
          placeholder={placeholder}
          aria-label={ariaLabel}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent outline-none",
            "placeholder:text-[var(--pixoui-text-faint)]",
            "disabled:cursor-not-allowed",
            inputClassName,
          )}
        />
        <IconButton
          data-slot="prompt-input-send"
          aria-label={sendLabel}
          variant="primary"
          size="sm"
          disabled={!canSend}
          onClick={() => submit(current)}
        >
          <SendGlyph />
        </IconButton>
      </div>
      {suggestions && suggestions.length > 0 ? (
        <div
          data-slot="prompt-input-suggestions"
          className="flex flex-wrap gap-1.5"
        >
          {suggestions.map((suggestion) => (
            <Chip
              key={suggestion}
              size="sm"
              disabled={disabled}
              onClick={() => handleSuggestion(suggestion)}
            >
              {suggestion}
            </Chip>
          ))}
        </div>
      ) : null}
    </div>
  );
}
