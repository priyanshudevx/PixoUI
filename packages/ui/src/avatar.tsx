"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useState,
} from "react";
import { cn } from "./lib/cn";
import { StatusDot, type StatusTone } from "./status-dot";

const avatarVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center overflow-visible rounded-full select-none",
    "bg-[var(--pixoui-accent-subtle)] text-[var(--pixoui-accent-strong)]",
    "font-[family-name:var(--pixoui-font-sans)] font-[var(--pixoui-weight-medium)]",
    "shadow-[inset_0_0_0_1px_var(--pixoui-border)]",
  ],
  {
    variants: {
      size: {
        xs: "size-5 text-[10px]",
        sm: "size-6 text-[length:var(--pixoui-text-caption)]",
        md: "size-8 text-[length:var(--pixoui-text-caption)]",
        lg: "size-10 text-[length:var(--pixoui-text-body)]",
        xl: "size-12 text-[length:var(--pixoui-text-subheading)]",
      },
    },
    defaultVariants: { size: "md" },
  },
);

export type AvatarSize = NonNullable<
  VariantProps<typeof avatarVariants>["size"]
>;

const AvatarGroupSizeContext = createContext<AvatarSize | undefined>(undefined);

/** First letters of the first two words, uppercased. */
export function avatarInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

export interface AvatarProps extends VariantProps<typeof avatarVariants> {
  src?: string;
  /** Person's name: drives initials fallback and the image alt. */
  name: string;
  /** Presence dot tone, e.g. "success" for online. Omit for no dot. */
  status?: StatusTone;
  statusLabel?: string;
  className?: string;
}

export function Avatar({
  src,
  name,
  size,
  status,
  statusLabel,
  className,
}: AvatarProps) {
  const groupSize = useContext(AvatarGroupSizeContext);
  const resolvedSize = size ?? groupSize ?? "md";
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const showImage = src !== undefined && failedSrc !== src;
  return (
    <span
      data-slot="avatar"
      data-size={resolvedSize}
      {...(showImage ? {} : { role: "img" as const, "aria-label": name })}
      className={cn(avatarVariants({ size: resolvedSize }), className)}
    >
      {showImage ? (
        <img
          data-slot="avatar-image"
          src={src}
          alt={name}
          className="size-full rounded-full object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span data-slot="avatar-initials" aria-hidden="true">
          {avatarInitials(name)}
        </span>
      )}
      {status ? (
        <span
          data-slot="avatar-status"
          className="absolute end-0 bottom-0 rounded-full ring-2 ring-[var(--pixoui-background)]"
        >
          <StatusDot tone={status} size="sm" label={statusLabel} />
        </span>
      ) : null}
    </span>
  );
}

export interface AvatarGroupProps {
  /** Max avatars shown before a +N overflow disc. */
  max?: number;
  size?: AvatarSize;
  "aria-label"?: string;
  className?: string;
  children: ReactNode;
}

export function AvatarGroup({
  max = 4,
  size = "md",
  "aria-label": ariaLabel,
  className,
  children,
}: AvatarGroupProps) {
  const items = Children.toArray(children);
  const visible = items.slice(0, max);
  const overflow = items.length - visible.length;
  return (
    <AvatarGroupSizeContext.Provider value={size}>
      {/* biome-ignore lint/a11y/useSemanticElements: labelled avatar stack, not a form fieldset */}
      <div
        role="group"
        data-slot="avatar-group"
        data-size={size}
        aria-label={ariaLabel}
        className={cn("flex items-center", className)}
      >
        {visible.map((child, index) =>
          isValidElement(child)
            ? cloneElement(
                child as React.ReactElement<{ className?: string }>,
                {
                  key: child.key ?? index,
                  className: cn(
                    index > 0 && "-ms-2",
                    "ring-2 ring-[var(--pixoui-background)]",
                    (child.props as { className?: string }).className,
                  ),
                },
              )
            : child,
        )}
        {overflow > 0 ? (
          <span
            data-slot="avatar-overflow"
            role="img"
            aria-label={`${overflow} more`}
            className={cn(
              avatarVariants({ size }),
              "-ms-2 bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-secondary)] ring-2 ring-[var(--pixoui-background)]",
            )}
          >
            <span aria-hidden="true">+{overflow}</span>
          </span>
        ) : null}
      </div>
    </AvatarGroupSizeContext.Provider>
  );
}

export { avatarVariants };
