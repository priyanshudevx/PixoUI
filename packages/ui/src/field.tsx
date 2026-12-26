"use client";

import { cva } from "class-variance-authority";
import {
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useId,
} from "react";
import { cn } from "./lib/cn";

export interface FieldCount {
  /** Current character count. */
  value: number;
  /** Maximum character count. */
  max: number;
  /** Custom counter text. Defaults to `value / max`. */
  formatter?: (value: number, max: number) => ReactNode;
}

export interface FieldProps {
  label?: ReactNode;
  /** Secondary text shown at the end of the label row. */
  hint?: ReactNode;
  /** Help text below the control. Replaced by `error` while an error is set. */
  description?: ReactNode;
  /** Error message below the control; announced with `role="alert"`. */
  error?: ReactNode;
  /** Character counter shown at the end of the message row. */
  count?: FieldCount;
  /** Keep the message line's height reserved even when it is empty. */
  reserveMessage?: boolean;
  /** Show a required indicator and mark the control as required. */
  required?: boolean;
  /** Explicit control id. Defaults to the child's own id, or a generated one. */
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}

const messageVariants = cva(
  "min-w-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
  {
    variants: {
      tone: {
        description: "text-[var(--pixoui-text-muted)]",
        error: "text-[var(--pixoui-danger-strong)]",
      },
    },
    defaultVariants: { tone: "description" },
  },
);

const countVariants = cva(
  [
    "ms-auto shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums",
    "motion-safe:transition-colors motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
  ],
  {
    variants: {
      tone: {
        normal: "text-[var(--pixoui-text-muted)]",
        warning: "text-[var(--pixoui-warning)]",
        over: "text-[var(--pixoui-danger-strong)]",
      },
    },
    defaultVariants: { tone: "normal" },
  },
);

/** Fraction of `max` at which the counter switches to the warning colour. */
const COUNT_WARNING_RATIO = 0.9;

type ControlProps = Record<string, unknown>;

function mergeDescribedBy(
  existing: unknown,
  ids: Array<string | undefined>,
): string | undefined {
  const parts = new Set<string>();
  if (typeof existing === "string") {
    for (const part of existing.split(/\s+/)) {
      if (part) parts.add(part);
    }
  }
  for (const id of ids) {
    if (id) parts.add(id);
  }
  return parts.size > 0 ? [...parts].join(" ") : undefined;
}

export function Field({
  label,
  hint,
  description,
  error,
  count,
  reserveMessage = false,
  required = false,
  htmlFor,
  className,
  children,
}: FieldProps) {
  const baseId = useId().replace(/:/g, "");
  const generatedControlId = `pixoui-field-${baseId}`;
  const descriptionId = `pixoui-field-${baseId}-description`;
  const errorId = `pixoui-field-${baseId}-error`;
  const countId = `pixoui-field-${baseId}-count`;

  const hasError = error != null && error !== false && error !== "";
  const hasDescription =
    !hasError &&
    description != null &&
    description !== false &&
    description !== "";
  const showMessageRow =
    hasError || hasDescription || reserveMessage || count != null;

  const countTone =
    count == null
      ? "normal"
      : count.value > count.max
        ? "over"
        : count.max > 0 && count.value >= count.max * COUNT_WARNING_RATIO
          ? "warning"
          : "normal";

  const child = isValidElement(children)
    ? (children as ReactElement<ControlProps>)
    : null;
  const childProps: ControlProps = child?.props ?? {};
  const childId =
    typeof childProps.id === "string" && childProps.id
      ? childProps.id
      : undefined;
  const controlId = childId ?? htmlFor ?? generatedControlId;

  const control = child
    ? cloneElement(child, {
        // Respect the child's own id; otherwise wire it to the label.
        ...(childId ? null : { id: controlId }),
        "aria-describedby": mergeDescribedBy(childProps["aria-describedby"], [
          hasError ? errorId : hasDescription ? descriptionId : undefined,
          count != null ? countId : undefined,
        ]),
        // An error always marks the control invalid; without one the
        // child's own aria-invalid is left untouched.
        ...(hasError ? { "aria-invalid": true } : null),
        ...(required && childProps.required === undefined
          ? { required: true }
          : null),
        ...(required && childProps["aria-required"] === undefined
          ? { "aria-required": true }
          : null),
      } as Partial<ControlProps>)
    : children;

  return (
    <div
      data-slot="field"
      data-invalid={hasError || undefined}
      data-required={required || undefined}
      className={cn(
        "flex flex-col gap-1.5 font-[family-name:var(--pixoui-font-sans)]",
        className,
      )}
    >
      {label != null || hint != null ? (
        <div className="flex items-baseline justify-between gap-3">
          {label != null ? (
            <label
              data-slot="field-label"
              htmlFor={controlId}
              className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]"
            >
              {label}
              {required ? (
                <span
                  data-slot="field-required-indicator"
                  aria-hidden="true"
                  className="ms-0.5 text-[var(--pixoui-danger-strong)]"
                >
                  *
                </span>
              ) : null}
            </label>
          ) : (
            <span />
          )}
          {hint != null ? (
            <span
              data-slot="field-hint"
              className="shrink-0 text-end text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]"
            >
              {hint}
            </span>
          ) : null}
        </div>
      ) : null}

      {control}

      {showMessageRow ? (
        <div
          data-slot="field-message-row"
          className="flex items-baseline gap-3"
        >
          {hasError ? (
            <p
              data-slot="field-error"
              id={errorId}
              role="alert"
              aria-atomic="true"
              className={messageVariants({ tone: "error" })}
            >
              {error}
            </p>
          ) : hasDescription ? (
            <p
              data-slot="field-description"
              id={descriptionId}
              className={messageVariants({ tone: "description" })}
            >
              {description}
            </p>
          ) : reserveMessage ? (
            <p
              data-slot="field-message-reserved"
              aria-hidden="true"
              className={cn(
                messageVariants({ tone: "description" }),
                "min-h-[var(--pixoui-leading-caption)]",
              )}
            >
              {"\u00a0"}
            </p>
          ) : null}

          {count != null ? (
            <span
              data-slot="field-count"
              data-state={countTone}
              id={countId}
              className={countVariants({ tone: countTone })}
            >
              {count.formatter
                ? count.formatter(count.value, count.max)
                : `${count.value} / ${count.max}`}
              {countTone === "over" ? (
                <span className="sr-only"> (over the limit)</span>
              ) : countTone === "warning" ? (
                <span className="sr-only"> (near the limit)</span>
              ) : null}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export {
  countVariants as fieldCountVariants,
  messageVariants as fieldMessageVariants,
};
