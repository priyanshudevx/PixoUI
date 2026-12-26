import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { Fragment } from "react";
import { cn } from "./lib/cn";

const kbdVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center select-none",
    "rounded-[calc(var(--pixoui-radius-control)/2.5)]",
    "bg-[var(--pixoui-surface)] text-[var(--pixoui-text-secondary)]",
    "shadow-[inset_0_0_0_1px_var(--pixoui-border),0_1px_0_var(--pixoui-border)]",
    "font-[family-name:var(--pixoui-font-mono)] font-[var(--pixoui-weight-mono)]",
  ],
  {
    variants: {
      size: {
        sm: "h-5 min-w-5 px-1 text-[11px]",
        md: "h-6 min-w-6 px-1.5 text-[length:var(--pixoui-text-caption)]",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export interface KbdProps extends VariantProps<typeof kbdVariants> {
  /** One key label, or an array rendered as a chord with "+" separators. */
  keys?: string[];
  className?: string;
  children?: ReactNode;
}

export function Kbd({ keys, size, className, children }: KbdProps) {
  if (keys && keys.length > 0) {
    return (
      <span
        data-slot="kbd-chord"
        className={cn("inline-flex items-center gap-1", className)}
      >
        {keys.map((key, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a chord may repeat a key label
          <Fragment key={`${key}-${index}`}>
            {index > 0 ? (
              <span
                aria-hidden="true"
                className="text-[var(--pixoui-text-faint)]"
              >
                +
              </span>
            ) : null}
            <kbd data-slot="kbd" className={kbdVariants({ size })}>
              {key}
            </kbd>
          </Fragment>
        ))}
      </span>
    );
  }
  return (
    <kbd data-slot="kbd" className={cn(kbdVariants({ size }), className)}>
      {children}
    </kbd>
  );
}

export { kbdVariants };
