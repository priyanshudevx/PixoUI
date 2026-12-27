"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
} from "react";
import { cn } from "./lib/cn";

const tabsListVariants = cva(
  [
    "inline-flex items-center",
    "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
  ],
  {
    variants: {
      variant: {
        // The only variant: a pill container. At the default size the
        // container is 32px tall (28px trigger + 2px padding each side).
        pill: "gap-0.5 rounded-[var(--pixoui-radius-button)] bg-[var(--pixoui-surface-muted)] p-0.5",
      },
      size: {
        sm: "text-[length:var(--pixoui-text-caption)]",
        md: "",
        lg: "text-[length:var(--pixoui-text-title)]",
      },
    },
    defaultVariants: { variant: "pill", size: "md" },
  },
);

const tabsTriggerVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap select-none",
    "font-[var(--pixoui-weight-medium)] text-[var(--pixoui-text-secondary)]",
    "motion-safe:transition-[background-color,color,box-shadow] motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
    "hover:text-[var(--pixoui-foreground)]",
    "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
    "disabled:pointer-events-none disabled:opacity-[var(--pixoui-disabled-opacity)]",
    "[&_svg]:size-[var(--pixoui-icon-md)] [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        pill: [
          "rounded-[calc(var(--pixoui-radius-button)-2px)] px-3",
          // ::before extends the touch area to 44px tall without
          // changing the visual height (per-size inset below).
          "before:absolute before:inset-x-0 before:content-['']",
          "data-[state=active]:bg-[var(--pixoui-surface)] data-[state=active]:text-[var(--pixoui-foreground)] data-[state=active]:shadow-[var(--pixoui-shadow-control)]",
        ],
      },
      size: {
        // Trigger = container control height minus the 2px list padding
        // on each side, so md renders a 32px pill container.
        sm: "h-[calc(var(--pixoui-control-sm)-4px)] before:-inset-y-2.5",
        md: "h-[calc(var(--pixoui-control-md)-4px)] before:-inset-y-2",
        lg: "h-[calc(var(--pixoui-control-lg)-4px)] px-4 before:-inset-y-1.5",
      },
    },
    defaultVariants: { variant: "pill", size: "md" },
  },
);

type TabsVariant = NonNullable<
  VariantProps<typeof tabsListVariants>["variant"]
>;
type TabsSize = NonNullable<VariantProps<typeof tabsListVariants>["size"]>;

interface TabsContextValue {
  variant: TabsVariant;
  size: TabsSize;
}

const TabsContext = createContext<TabsContextValue>({
  variant: "pill",
  size: "md",
});

export interface TabsProps
  extends ComponentProps<typeof TabsPrimitive.Root>,
    VariantProps<typeof tabsListVariants> {}

/**
 * Tabs root. Arrow-key navigation, Home/End and activation follow Radix
 * defaults (automatic activation unless `activationMode="manual"`).
 * `variant`/`size` cascade to TabsList and TabsTrigger. The pill is
 * the only variant (there is no underline style).
 */
export function Tabs({
  className,
  variant = "pill",
  size = "md",
  ...props
}: TabsProps) {
  return (
    <TabsContext.Provider
      value={{ variant: variant ?? "pill", size: size ?? "md" }}
    >
      <TabsPrimitive.Root
        data-slot="tabs"
        data-variant={variant}
        className={cn("flex flex-col gap-3", className)}
        {...props}
      />
    </TabsContext.Provider>
  );
}

export interface TabsOption {
  value: string;
  label: ReactNode;
  /** Small count badge after the label, e.g. number of items in the tab. */
  count?: number;
  disabled?: boolean;
}

export interface TabsListProps
  extends ComponentProps<typeof TabsPrimitive.List> {
  /**
   * Convenience config: renders one trigger per option. When given, it
   * replaces `children`; use children composition for custom triggers.
   */
  options?: TabsOption[];
  variant?: TabsVariant;
  size?: TabsSize;
}

export function TabsList({
  className,
  options,
  variant,
  size,
  children,
  ...props
}: TabsListProps) {
  const context = useContext(TabsContext);
  const resolvedVariant = variant ?? context.variant;
  const resolvedSize = size ?? context.size;
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        tabsListVariants({ variant: resolvedVariant, size: resolvedSize }),
        className,
      )}
      {...props}
    >
      {options
        ? options.map((option) => (
            <TabsTrigger
              key={option.value}
              value={option.value}
              count={option.count}
              disabled={option.disabled}
              variant={resolvedVariant}
              size={resolvedSize}
            >
              {option.label}
            </TabsTrigger>
          ))
        : children}
    </TabsPrimitive.List>
  );
}

export interface TabsTriggerProps
  extends ComponentProps<typeof TabsPrimitive.Trigger> {
  count?: number;
  variant?: TabsVariant;
  size?: TabsSize;
}

export function TabsTrigger({
  className,
  count,
  variant,
  size,
  children,
  ...props
}: TabsTriggerProps) {
  const context = useContext(TabsContext);
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        tabsTriggerVariants({
          variant: variant ?? context.variant,
          size: size ?? context.size,
        }),
        className,
      )}
      {...props}
    >
      {children}
      {count !== undefined ? (
        <span
          data-slot="tabs-trigger-count"
          className={cn(
            "inline-flex min-w-5 items-center justify-center rounded-full px-1",
            "bg-[var(--pixoui-fill-soft)] text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
            "font-[var(--pixoui-weight-medium)] text-[var(--pixoui-text-muted)]",
          )}
        >
          {count}
        </span>
      ) : null}
    </TabsPrimitive.Trigger>
  );
}

export type TabsPanelProps = ComponentProps<typeof TabsPrimitive.Content>;

/** Tab panel (Radix Content). Focusable region with a token focus ring. */
export function TabsPanel({ className, ...props }: TabsPanelProps) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-panel"
      className={cn(
        "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-foreground)]",
        "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
        className,
      )}
      {...props}
    />
  );
}

/** Alias matching the Radix name. */
export const TabsContent = TabsPanel;

export { tabsListVariants, tabsTriggerVariants };
