import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "./lib/cn";

const buttonVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap select-none",
    "rounded-[var(--pixoui-radius-button)] font-[family-name:var(--pixoui-font-sans)]",
    "text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]",
    "transition-[background-color,color,box-shadow,transform] duration-[var(--pixoui-duration-hover-in)] ease-[var(--pixoui-ease-out)]",
    "active:scale-[var(--pixoui-press-scale)] active:duration-[var(--pixoui-duration-press)]",
    "focus-visible:outline-2 focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
    "disabled:pointer-events-none disabled:opacity-45",
    "[&_svg]:size-4 [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--pixoui-accent)] text-[var(--pixoui-on-accent)] shadow-[var(--pixoui-shadow-control)] hover:bg-[color-mix(in_oklch,var(--pixoui-accent),black_8%)]",
        secondary:
          "bg-[var(--pixoui-surface)] text-[var(--pixoui-foreground)] shadow-[var(--pixoui-shadow-control)] hover:bg-[var(--pixoui-control-hover)]",
        subtle:
          "bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)] hover:bg-[color-mix(in_oklch,var(--pixoui-accent-subtle),var(--pixoui-accent)_10%)]",
        ghost:
          "bg-transparent text-[var(--pixoui-text-secondary)] hover:bg-[var(--pixoui-fill-soft)] hover:text-[var(--pixoui-foreground)]",
        destructive:
          "bg-[var(--pixoui-danger)] text-white shadow-[var(--pixoui-shadow-control)] hover:bg-[color-mix(in_oklch,var(--pixoui-danger),black_8%)]",
      },
      size: {
        xs: "h-[var(--pixoui-control-xs)] px-2.5 text-[length:var(--pixoui-text-caption)]",
        sm: "h-[var(--pixoui-control-sm)] px-3",
        md: "h-[var(--pixoui-control-md)] px-3.5",
        lg: "h-[var(--pixoui-control-lg)] px-4",
        xl: "h-[var(--pixoui-control-xl)] px-5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  type = "button",
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      type={asChild ? undefined : type}
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { buttonVariants };
