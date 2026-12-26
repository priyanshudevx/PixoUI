import type { ReactNode } from "react";
import { cn } from "./lib/cn";

export interface KeyValueItem {
  key: ReactNode;
  value: ReactNode;
}

export interface KeyValueListProps {
  items: KeyValueItem[];
  /** Hairline between rows. Defaults to true. */
  divider?: boolean;
  /** Key column width class. Defaults to a 10rem column. */
  keyClassName?: string;
  className?: string;
}

/** Definition-list style key/value rows. */
export function KeyValueList({
  items,
  divider = true,
  keyClassName,
  className,
}: KeyValueListProps) {
  return (
    <dl
      data-slot="key-value-list"
      className={cn(
        "flex w-full flex-col font-[family-name:var(--pixoui-font-sans)]",
        className,
      )}
    >
      {items.map((item, index) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: items are static display data, keys may be nodes
          key={index}
          data-slot="key-value-row"
          className={cn(
            "flex items-baseline gap-4 py-2",
            divider &&
              index > 0 &&
              "border-t border-[var(--pixoui-border-subtle)]",
          )}
        >
          <dt
            className={cn(
              "w-40 shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]",
              keyClassName,
            )}
          >
            {item.key}
          </dt>
          <dd className="min-w-0 flex-1 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-foreground)]">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
