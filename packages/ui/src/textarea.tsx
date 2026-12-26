import { cva, type VariantProps } from "class-variance-authority";
import type { Ref, TextareaHTMLAttributes } from "react";
import { cn } from "./lib/cn";

/** Mirrors Input's surface: same field token, border ring and focus ring. */
const textareaVariants = cva(
  [
    "w-full min-w-0 px-3.5 py-2.5",
    "rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-field)]",
    "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)]",
    "leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-regular)] text-[var(--pixoui-foreground)]",
    "placeholder:text-[var(--pixoui-text-faint)] outline-none",
    "motion-safe:transition-[box-shadow,background-color] motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
    "disabled:cursor-not-allowed disabled:opacity-[var(--pixoui-disabled-opacity)]",
  ],
  {
    variants: {
      state: {
        default: [
          "shadow-[inset_0_0_0_1px_var(--pixoui-border)]",
          "hover:shadow-[inset_0_0_0_1px_var(--pixoui-border-strong)]",
          "focus-visible:shadow-[inset_0_0_0_1px_var(--pixoui-accent),0_0_0_2px_var(--pixoui-accent-subtle)]",
        ],
        valid: [
          "shadow-[inset_0_0_0_1px_var(--pixoui-success)]",
          "focus-visible:shadow-[inset_0_0_0_1px_var(--pixoui-success),0_0_0_2px_var(--pixoui-success-subtle)]",
        ],
        invalid: [
          "shadow-[inset_0_0_0_1px_var(--pixoui-danger)]",
          "focus-visible:shadow-[inset_0_0_0_1px_var(--pixoui-danger),0_0_0_2px_var(--pixoui-danger-subtle)]",
        ],
      },
      resize: {
        none: "resize-none",
        vertical: "resize-y",
        both: "resize",
      },
    },
    defaultVariants: { state: "default", resize: "vertical" },
  },
);

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement>,
    Pick<VariantProps<typeof textareaVariants>, "resize"> {
  /** Success state: success border ring. */
  valid?: boolean;
  /** Convenience for `aria-invalid`; an explicit `aria-invalid` wins. */
  invalid?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}

export function Textarea({
  className,
  resize,
  valid = false,
  invalid,
  rows = 4,
  ref,
  ...props
}: TextareaProps) {
  const ariaInvalid = props["aria-invalid"];
  const isInvalid =
    ariaInvalid !== undefined
      ? ariaInvalid === true ||
        ariaInvalid === "true" ||
        ariaInvalid === "grammar" ||
        ariaInvalid === "spelling"
      : invalid === true;
  const state = isInvalid ? "invalid" : valid ? "valid" : "default";
  return (
    <textarea
      ref={ref}
      rows={rows}
      data-slot="textarea"
      data-state={state}
      data-valid={valid || undefined}
      data-invalid={isInvalid || undefined}
      aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
      className={cn(textareaVariants({ state, resize }), className)}
      {...props}
    />
  );
}

export { textareaVariants };
