import type { ReactNode } from "react";
import { cn } from "./lib/cn";

export interface FieldProps {
  label?: string;
  hint?: string;
  description?: string;
  error?: string;
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}

export function Field({
  label,
  hint,
  description,
  error,
  htmlFor,
  className,
  children,
}: FieldProps) {
  return (
    <div data-slot="field" className={cn("flex flex-col gap-1.5", className)}>
      {label ? (
        <div className="flex items-baseline justify-between gap-3">
          <label
            htmlFor={htmlFor}
            className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-foreground)]"
          >
            {label}
          </label>
          {hint ? (
            <span className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]">
              {hint}
            </span>
          ) : null}
        </div>
      ) : null}
      {children}
      {error ? (
        <p
          role="alert"
          className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-danger)]"
        >
          {error}
        </p>
      ) : description ? (
        <p className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]">
          {description}
        </p>
      ) : null}
    </div>
  );
}
