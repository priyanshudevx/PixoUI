"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";
import { Button } from "./button";
import { ChipGroup } from "./chip-group";
import { Input } from "./input";
import { cn } from "./lib/cn";
import { RadioGroup } from "./radio-group";

export interface ClarifyingOption {
  value: string;
  label: ReactNode;
  /** Shown under the label in the radio variant; ignored by chips. */
  description?: ReactNode;
  disabled?: boolean;
}

/**
 * Reserved option value submitted when the free-text "Other" choice is
 * picked. Do not use it as a real option value.
 */
export const CLARIFYING_OTHER_VALUE = "other";

export interface ClarifyingQuestionProps {
  question: ReactNode;
  description?: ReactNode;
  options: ClarifyingOption[];
  /** "radio" shows descriptions; "chips" is a compact single-select row. */
  variant?: "radio" | "chips";
  /** Add a free-text "Other" choice. */
  allowOther?: boolean;
  otherLabel?: ReactNode;
  otherPlaceholder?: string;
  /** Controlled selection (an option value, or CLARIFYING_OTHER_VALUE). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string | undefined) => void;
  /**
   * Called on submit. For "Other", value is CLARIFYING_OTHER_VALUE and
   * otherText carries the trimmed free text.
   */
  onSubmit?: (value: string, otherText?: string) => void;
  /** Renders a Skip button when provided. */
  onSkip?: () => void;
  submitLabel?: ReactNode;
  skipLabel?: ReactNode;
  className?: string;
}

/**
 * One clarifying question from the agent, with pickable answers and an
 * optional free-text escape hatch. Submit stays disabled until an option
 * is chosen (or "Other" has text).
 */
export function ClarifyingQuestion({
  question,
  description,
  options,
  variant = "radio",
  allowOther = false,
  otherLabel = "Other",
  otherPlaceholder = "Type your answer…",
  value,
  defaultValue,
  onValueChange,
  onSubmit,
  onSkip,
  submitLabel = "Continue",
  skipLabel = "Skip",
  className,
}: ClarifyingQuestionProps) {
  const [uncontrolled, setUncontrolled] = useState<string | undefined>(
    defaultValue,
  );
  const [otherText, setOtherText] = useState("");
  const selected = value ?? uncontrolled;
  const questionId = `pixoui-clarifying-${useId().replace(/:/g, "")}`;
  const otherInputId = `${questionId}-other`;

  const select = (next: string | undefined) => {
    if (value === undefined) setUncontrolled(next);
    onValueChange?.(next);
  };

  const otherChosen = allowOther && selected === CLARIFYING_OTHER_VALUE;
  const canSubmit =
    selected !== undefined && (!otherChosen || otherText.trim().length > 0);

  const submit = () => {
    if (!canSubmit || selected === undefined) return;
    if (otherChosen) onSubmit?.(CLARIFYING_OTHER_VALUE, otherText.trim());
    else onSubmit?.(selected);
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: labelled question card, not a form fieldset
    <div
      role="group"
      data-slot="clarifying-question"
      data-variant={variant}
      aria-labelledby={questionId}
      className={cn(
        "flex w-full flex-col gap-3 p-[var(--pixoui-card-padding)]",
        "rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)]",
        "shadow-[var(--pixoui-shadow-resting),inset_0_0_0_1px_var(--pixoui-border)]",
        "font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
        className,
      )}
    >
      <div className="flex flex-col gap-0.5">
        <p
          id={questionId}
          className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]"
        >
          {question}
        </p>
        {description ? (
          <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]">
            {description}
          </p>
        ) : null}
      </div>
      {variant === "radio" ? (
        <RadioGroup
          aria-labelledby={questionId}
          value={selected ?? ""}
          onValueChange={select}
          options={[
            ...options,
            ...(allowOther
              ? [{ value: CLARIFYING_OTHER_VALUE, label: otherLabel }]
              : []),
          ]}
        />
      ) : (
        <ChipGroup
          aria-labelledby={questionId}
          value={selected ? [selected] : []}
          onValueChange={(next) => select(next[next.length - 1])}
          options={[
            ...options.map((option) => ({
              value: option.value,
              label: option.label,
              disabled: option.disabled,
            })),
            ...(allowOther
              ? [{ value: CLARIFYING_OTHER_VALUE, label: otherLabel }]
              : []),
          ]}
        />
      )}
      {otherChosen ? (
        <div data-slot="clarifying-question-other">
          <label htmlFor={otherInputId} className="sr-only">
            {otherLabel}
          </label>
          <Input
            id={otherInputId}
            value={otherText}
            placeholder={otherPlaceholder}
            onChange={(event) => setOtherText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") submit();
            }}
          />
        </div>
      ) : null}
      <div
        data-slot="clarifying-question-actions"
        className="flex flex-wrap items-center justify-end gap-2"
      >
        {onSkip ? (
          <Button variant="ghost" onClick={onSkip}>
            {skipLabel}
          </Button>
        ) : null}
        <Button variant="primary" disabled={!canSubmit} onClick={submit}>
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
