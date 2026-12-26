"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { useId, useState } from "react";
import { Button } from "./button";
import { Chip } from "./chip";
import { IconButton } from "./icon-button";
import { cn } from "./lib/cn";

export interface QueuedInstruction {
  id: string;
  text: string;
}

export interface SteeringPreset {
  id: string;
  label: string;
  /** Instruction submitted on click. Defaults to the label. */
  instruction?: string;
}

export interface AgentSteeringProps {
  /** Controlled draft. Omit for internal state. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /**
   * Queue an instruction for the agent's next step. Called with the
   * trimmed text on Enter / Add instruction / preset chip. The draft
   * clears unless the handler returns `false`.
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: returning nothing means "clear"; only an explicit false vetoes
  onSubmit?: (instruction: string) => boolean | void;
  /** Instructions already waiting; each can be removed. */
  queued?: QueuedInstruction[];
  onRemoveQueued?: (id: string) => void;
  /** One-tap instruction chips above the input. */
  presets?: SteeringPreset[];
  /** Quick action: pause the run. */
  onPause?: () => void;
  pauseLabel?: string;
  /**
   * Quick action: interrupt now with the current draft instead of
   * queueing it. Enabled only while the draft is non-empty; the draft
   * clears unless the handler returns `false`.
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: returning nothing means "clear"; only an explicit false vetoes
  onRedirect?: (instruction: string) => boolean | void;
  redirectLabel?: string;
  submitLabel?: string;
  placeholder?: string;
  /** The run is over: input, chips and quick actions all close. */
  runFinished?: boolean;
  /** Note shown when `runFinished`. */
  finishedLabel?: ReactNode;
  disabled?: boolean;
  "aria-label"?: string;
  className?: string;
}

/** Original compass glyph (own drawing, currentColor). */
function CompassGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <circle
        cx="12"
        cy="12"
        r="8.75"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <path
        d="m15.5 8.5-2 5-5 2 2-5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Original cross glyph (own drawing, currentColor). */
function CrossGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="m6.5 6.5 11 11M17.5 6.5l-11 11"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Original pause glyph (own drawing, currentColor). */
function PauseGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <rect
        x="6.5"
        y="5"
        width="3.6"
        height="14"
        rx="1.4"
        fill="currentColor"
      />
      <rect
        x="13.9"
        y="5"
        width="3.6"
        height="14"
        rx="1.4"
        fill="currentColor"
      />
    </svg>
  );
}

/** Original redirect glyph (own drawing, currentColor): bent arrow. */
function RedirectGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M4.5 19.5v-6a4 4 0 0 1 4-4h8"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="m13 5.5 4 4-4 4"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Steer a run in flight: type an instruction and queue it for the next
 * step (Enter), interrupt immediately with Redirect, pause, or tap a
 * preset chip. Queued instructions list below with per-item removal.
 * Everything closes when the run has finished.
 */
export function AgentSteering({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  queued = [],
  onRemoveQueued,
  presets,
  onPause,
  pauseLabel = "Pause",
  onRedirect,
  redirectLabel = "Redirect now",
  submitLabel = "Add instruction",
  placeholder = "Steer the agent… e.g. skip the tests, focus on the API",
  runFinished = false,
  finishedLabel = "This run has finished — steering is closed.",
  disabled = false,
  "aria-label": ariaLabel = "Agent steering",
  className,
}: AgentSteeringProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const draft = value !== undefined ? value : uncontrolled;
  const closed = disabled || runFinished;
  const hasText = draft.trim().length > 0;
  const inputId = `pixoui-steering-${useId().replace(/:/g, "")}`;

  const setDraft = (next: string) => {
    if (value === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  const submit = (instruction: string) => {
    const text = instruction.trim();
    if (closed || text.length === 0) return;
    if (onSubmit?.(text) !== false) setDraft("");
  };

  const redirect = () => {
    const text = draft.trim();
    if (closed || text.length === 0) return;
    if (onRedirect?.(text) !== false) setDraft("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    // Never submit mid-IME-composition (e.g. confirming a candidate).
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    submit(draft);
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: labelled steering panel, not a form fieldset
    <div
      role="group"
      data-slot="agent-steering"
      data-finished={runFinished || undefined}
      aria-label={ariaLabel}
      className={cn(
        "flex w-full flex-col gap-3 font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
        "rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)]",
        "shadow-[var(--pixoui-shadow-resting),inset_0_0_0_1px_var(--pixoui-border)]",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)] [&_svg]:size-3.5"
        >
          <CompassGlyph />
        </span>
        <label
          htmlFor={inputId}
          className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
        >
          Steer this run
        </label>
        {queued.length > 0 ? (
          <span
            data-slot="agent-steering-queued-count"
            role="status"
            className="ms-auto text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]"
          >
            {queued.length} queued
          </span>
        ) : null}
      </div>

      {presets && presets.length > 0 ? (
        <div
          data-slot="agent-steering-presets"
          className="flex flex-wrap gap-1.5"
        >
          {presets.map((preset) => (
            <Chip
              key={preset.id}
              size="sm"
              disabled={closed}
              onClick={() => submit(preset.instruction ?? preset.label)}
            >
              {preset.label}
            </Chip>
          ))}
        </div>
      ) : null}

      <div
        data-slot="agent-steering-field"
        data-disabled={closed || undefined}
        className={cn(
          "rounded-[var(--pixoui-radius-field)] bg-[var(--pixoui-field)] px-3.5 py-2.5",
          "shadow-[inset_0_0_0_1px_var(--pixoui-border)]",
          "motion-safe:transition-[box-shadow] motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
          "hover:shadow-[inset_0_0_0_1px_var(--pixoui-border-strong)]",
          "has-[:focus-visible]:shadow-[inset_0_0_0_1px_var(--pixoui-accent),0_0_0_2px_var(--pixoui-accent-subtle)]",
          closed &&
            "pointer-events-none opacity-[var(--pixoui-disabled-opacity)]",
        )}
      >
        <textarea
          id={inputId}
          data-slot="agent-steering-input"
          value={draft}
          rows={2}
          disabled={closed}
          placeholder={placeholder}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          className={cn(
            "w-full resize-none bg-transparent outline-none",
            "text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-foreground)]",
            "placeholder:text-[var(--pixoui-text-faint)]",
          )}
        />
      </div>

      {runFinished ? (
        <p
          data-slot="agent-steering-finished"
          role="status"
          className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]"
        >
          {finishedLabel}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {onPause ? (
          <Button
            variant="ghost"
            size="sm"
            icon={<PauseGlyph />}
            data-slot="agent-steering-pause"
            disabled={closed}
            onClick={onPause}
          >
            {pauseLabel}
          </Button>
        ) : null}
        {onRedirect ? (
          <Button
            variant="secondary"
            size="sm"
            icon={<RedirectGlyph />}
            data-slot="agent-steering-redirect"
            disabled={closed || !hasText}
            onClick={redirect}
          >
            {redirectLabel}
          </Button>
        ) : null}
        <Button
          variant="primary"
          size="sm"
          data-slot="agent-steering-submit"
          disabled={closed || !hasText}
          className="ms-auto"
          onClick={() => submit(draft)}
        >
          {submitLabel}
        </Button>
      </div>

      {queued.length > 0 ? (
        <ul
          data-slot="agent-steering-queue"
          aria-label="Queued instructions"
          className="flex flex-col gap-1.5"
        >
          {queued.map((item, index) => (
            <li
              key={item.id}
              data-slot="agent-steering-queued-item"
              className="flex items-center gap-2.5 rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-surface-soft)] px-3 py-2 shadow-[inset_0_0_0_1px_var(--pixoui-border-subtle)]"
            >
              <span
                aria-hidden="true"
                className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--pixoui-fill-soft)] text-[length:var(--pixoui-text-caption)] leading-none font-[var(--pixoui-weight-medium)] tabular-nums text-[var(--pixoui-text-secondary)]"
              >
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]">
                {item.text}
              </span>
              {onRemoveQueued ? (
                <IconButton
                  variant="ghost"
                  size="xs"
                  data-slot="agent-steering-remove"
                  aria-label={`Remove queued instruction: ${item.text}`}
                  disabled={closed}
                  onClick={() => onRemoveQueued(item.id)}
                >
                  <CrossGlyph />
                </IconButton>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
