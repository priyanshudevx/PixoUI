import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "./lib/cn";

const buttonGroupVariants = cva(
  ["inline-flex", "[&>*]:relative [&>*:focus-visible]:z-10"],
  {
    variants: {
      orientation: {
        horizontal: "flex-row items-stretch",
        vertical: "flex-col items-stretch",
      },
      attached: {
        true: "",
        false: "gap-2",
      },
    },
    compoundVariants: [
      {
        orientation: "horizontal",
        attached: true,
        className: [
          // Joined corners: outer ends keep the button radius, inner ends square.
          "[&>*:not(:only-child):first-child]:rounded-r-none",
          "[&>*:not(:only-child):last-child]:rounded-l-none",
          "[&>*:not(:first-child):not(:last-child)]:rounded-none",
          // Divider between segments.
          "[&>*:not(:first-child)]:-ml-px [&>*:not(:first-child)]:border-l [&>*:not(:first-child)]:border-solid [&>*:not(:first-child)]:border-[var(--pixoui-border)]",
        ],
      },
      {
        orientation: "vertical",
        attached: true,
        className: [
          "[&>*:not(:only-child):first-child]:rounded-b-none",
          "[&>*:not(:only-child):last-child]:rounded-t-none",
          "[&>*:not(:first-child):not(:last-child)]:rounded-none",
          "[&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:border-t [&>*:not(:first-child)]:border-solid [&>*:not(:first-child)]:border-[var(--pixoui-border)]",
        ],
      },
    ],
    defaultVariants: { orientation: "horizontal", attached: true },
  },
);

export interface ButtonGroupProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof buttonGroupVariants> {
  /** Accessible name for the group, e.g. "Text alignment". */
  "aria-label"?: string;
}

export function ButtonGroup({
  className,
  orientation,
  attached,
  ...props
}: ButtonGroupProps) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: button group needs role="group" with an optional aria-label
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation ?? "horizontal"}
      className={cn(buttonGroupVariants({ orientation, attached }), className)}
      {...props}
    />
  );
}

export { buttonGroupVariants };
