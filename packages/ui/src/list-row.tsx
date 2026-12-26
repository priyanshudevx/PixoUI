import type { MouseEventHandler, ReactNode } from "react";
import { cn } from "./lib/cn";

export interface ListRowProps {
  leading?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  trailing?: ReactNode;
  /** Renders a link row. Takes precedence over onClick. */
  href?: string;
  /** Renders a button row. */
  onClick?: MouseEventHandler<HTMLElement>;
  selected?: boolean;
  disabled?: boolean;
  className?: string;
}

const rowClassName = [
  "flex w-full items-center gap-3 px-3 py-2.5 text-start",
  "rounded-[var(--pixoui-radius-row)]",
  "font-[family-name:var(--pixoui-font-sans)]",
  "motion-safe:transition-colors motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
].join(" ");

/** One row of a list: leading slot, title/description, trailing slot. */
export function ListRow({
  leading,
  title,
  description,
  trailing,
  href,
  onClick,
  selected = false,
  disabled = false,
  className,
}: ListRowProps) {
  const content = (
    <>
      {leading ? (
        <span data-slot="list-row-leading" className="shrink-0">
          {leading}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]">
          {title}
        </span>
        {description ? (
          <span className="truncate text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]">
            {description}
          </span>
        ) : null}
      </span>
      {trailing ? (
        <span
          data-slot="list-row-trailing"
          className="flex shrink-0 items-center gap-2 text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]"
        >
          {trailing}
        </span>
      ) : null}
    </>
  );

  const shared = {
    "data-slot": "list-row",
    "data-selected": selected || undefined,
    "data-disabled": disabled || undefined,
    "aria-current": selected ? (true as const) : undefined,
    className: cn(
      rowClassName,
      selected ? "bg-[var(--pixoui-accent-subtle)]" : "bg-transparent",
      disabled &&
        "pointer-events-none opacity-[var(--pixoui-disabled-opacity)]",
      className,
    ),
  };

  const interactiveClassName = cn(
    "cursor-pointer hover:bg-[var(--pixoui-fill-soft)]",
    selected && "hover:bg-[var(--pixoui-accent-subtle)]",
    "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
  );

  if (href !== undefined) {
    return (
      <a
        href={disabled ? undefined : href}
        aria-disabled={disabled || undefined}
        onClick={onClick}
        {...shared}
        className={cn(shared.className, interactiveClassName)}
      >
        {content}
      </a>
    );
  }
  if (onClick) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        {...shared}
        className={cn(shared.className, interactiveClassName)}
      >
        {content}
      </button>
    );
  }
  return <div {...shared}>{content}</div>;
}
