import { cva, type VariantProps } from "class-variance-authority";
import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { cn } from "./lib/cn";

/**
 * The visual control is the wrapper: border, background and the focus ring
 * live on it so prefix/suffix/status slots sit inside the same ring.
 * `has-[:focus-visible]` keeps the ring keyboard-only, matching Button.
 */
const inputVariants = cva(
  [
    "flex w-full min-w-0 items-center gap-2 ps-3.5 pe-3.5",
    "bg-[var(--pixoui-field)]",
    "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)]",
    "leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-regular)] text-[var(--pixoui-foreground)]",
    "motion-safe:transition-[box-shadow,background-color] motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
    "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-45",
  ],
  {
    variants: {
      size: {
        sm: "h-[var(--pixoui-control-sm)] rounded-[var(--pixoui-radius-field-sm)]",
        md: "h-[var(--pixoui-control-md)] rounded-[var(--pixoui-radius-field-md)]",
        lg: "h-[var(--pixoui-control-lg)] rounded-[var(--pixoui-radius-field-lg)]",
        xl: "h-[var(--pixoui-control-xl)] rounded-[var(--pixoui-radius-field-xl)]",
      },
      state: {
        default: [
          "shadow-[inset_0_0_0_1px_var(--pixoui-border)]",
          "hover:shadow-[inset_0_0_0_1px_var(--pixoui-border-strong)]",
          "has-[:focus-visible]:shadow-[inset_0_0_0_1px_var(--pixoui-accent),0_0_0_2px_var(--pixoui-accent-subtle)]",
        ],
        valid: [
          "shadow-[inset_0_0_0_1px_var(--pixoui-success)]",
          "hover:shadow-[inset_0_0_0_1px_var(--pixoui-success)]",
          "has-[:focus-visible]:shadow-[inset_0_0_0_1px_var(--pixoui-success),0_0_0_2px_var(--pixoui-success-subtle)]",
        ],
        invalid: [
          "shadow-[inset_0_0_0_1px_var(--pixoui-danger)]",
          "hover:shadow-[inset_0_0_0_1px_var(--pixoui-danger)]",
          "has-[:focus-visible]:shadow-[inset_0_0_0_1px_var(--pixoui-danger),0_0_0_2px_var(--pixoui-danger-subtle)]",
        ],
      },
    },
    defaultVariants: { size: "md", state: "default" },
  },
);

const slotClassName =
  "flex shrink-0 items-center text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-text-muted)] [&_svg]:size-4 [&_svg]:shrink-0";

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "prefix">,
    Pick<VariantProps<typeof inputVariants>, "size"> {
  /** Success state: success border plus a check in the status slot. */
  valid?: boolean;
  /** Convenience for `aria-invalid`; an explicit `aria-invalid` wins. */
  invalid?: boolean;
  /** Leading slot: a string renders as a unit label, a node as-is (icon). */
  prefix?: ReactNode;
  /** Trailing slot: a string renders as a unit label, a node as-is (icon). */
  suffix?: ReactNode;
  /**
   * Status slot at the trailing end, for async-check icons (spinner, check).
   * Overrides the default valid check; pass `null` to suppress it.
   */
  status?: ReactNode;
  /** Classes for the outer control (border/background/focus ring live there). */
  className?: string;
  /** Classes for the native input element itself. */
  inputClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      className="size-4 shrink-0 text-[var(--pixoui-success)]"
    >
      <path
        d="M3 8.5 6.5 12 13 4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Input({
  className,
  inputClassName,
  size,
  valid = false,
  invalid,
  prefix,
  suffix,
  status,
  disabled,
  ref,
  ...props
}: InputProps) {
  const ariaInvalid = props["aria-invalid"];
  const isInvalid =
    ariaInvalid !== undefined
      ? ariaInvalid === true ||
        ariaInvalid === "true" ||
        ariaInvalid === "grammar" ||
        ariaInvalid === "spelling"
      : invalid === true;
  const state = isInvalid ? "invalid" : valid ? "valid" : "default";
  const showStatus = status !== undefined || (valid && !isInvalid);

  return (
    <div
      data-slot="input-control"
      data-size={size ?? "md"}
      data-state={state}
      data-valid={valid || undefined}
      data-invalid={isInvalid || undefined}
      data-disabled={disabled || undefined}
      className={cn(inputVariants({ size, state }), className)}
    >
      {prefix != null ? (
        <span data-slot="input-prefix" className={slotClassName}>
          {prefix}
        </span>
      ) : null}
      <input
        ref={ref}
        data-slot="input"
        disabled={disabled}
        aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent text-start outline-none",
          "placeholder:text-[var(--pixoui-text-faint)]",
          "disabled:cursor-not-allowed",
          inputClassName,
        )}
        {...props}
      />
      {suffix != null ? (
        <span data-slot="input-suffix" className={slotClassName}>
          {suffix}
        </span>
      ) : null}
      {showStatus ? (
        <span data-slot="input-status" className={slotClassName}>
          {status !== undefined ? status : <CheckIcon />}
        </span>
      ) : null}
    </div>
  );
}

export { inputVariants };
