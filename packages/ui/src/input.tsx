import { cva, type VariantProps } from "class-variance-authority";
import type { InputHTMLAttributes } from "react";
import { cn } from "./lib/cn";

const inputVariants = cva(
  [
    "w-full min-w-0 rounded-[var(--pixoui-radius-field)] bg-[var(--pixoui-field)] px-3.5",
    "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)]",
    "leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-regular)] text-[var(--pixoui-foreground)]",
    "shadow-[inset_0_0_0_1px_var(--pixoui-border)] outline-none",
    "transition-[box-shadow,background-color] duration-[var(--pixoui-duration-hover-in)] ease-[var(--pixoui-ease-out)]",
    "placeholder:text-[var(--pixoui-text-faint)]",
    "hover:shadow-[inset_0_0_0_1px_var(--pixoui-border-strong)]",
    "focus-visible:shadow-[inset_0_0_0_1px_var(--pixoui-accent),0_0_0_2px_var(--pixoui-accent-subtle)]",
    "aria-[invalid=true]:shadow-[inset_0_0_0_1px_var(--pixoui-danger)]",
    "disabled:pointer-events-none disabled:opacity-45",
  ],
  {
    variants: {
      size: {
        sm: "h-[var(--pixoui-control-sm)]",
        md: "h-[var(--pixoui-control-md)]",
        lg: "h-[var(--pixoui-control-lg)]",
        xl: "h-[var(--pixoui-control-xl)]",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof inputVariants> {}

export function Input({ className, size, ...props }: InputProps) {
  return (
    <input
      data-slot="input"
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  );
}

export { inputVariants };
