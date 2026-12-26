"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "./button";
import { IconButton } from "./icon-button";

/** Original copy glyph (own drawing, currentColor). */
function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <rect
        x="9"
        y="9"
        width="11"
        height="11"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

async function writeToClipboard(value: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  // Fallback for non-secure contexts / older browsers.
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    if (!document.execCommand("copy")) {
      throw new Error("Copy command was rejected");
    }
  } finally {
    document.body.removeChild(textarea);
  }
}

export interface CopyButtonProps
  extends Omit<
    ButtonProps,
    | "onClick"
    | "onCopy"
    | "loading"
    | "loadingLabel"
    | "done"
    | "icon"
    | "iconEnd"
    | "reserveWidth"
    | "asChild"
    | "children"
    | "value"
  > {
  /** Text written to the clipboard. */
  value: string;
  /** Rest-state label. Defaults to "Copy". */
  children?: ReactNode;
  /** Label shown after a successful copy. Defaults to "Copied". */
  copiedLabel?: ReactNode;
  /** How long the copied state stays, in ms. Defaults to 2000. */
  copiedTimeout?: number;
  /** Render icon-only (accessible name comes from the label text). */
  iconOnly?: boolean;
  onCopy?: (value: string) => void;
  onCopyError?: (error: unknown) => void;
}

export function CopyButton({
  value,
  children = "Copy",
  copiedLabel = "Copied",
  copiedTimeout = 2000,
  iconOnly = false,
  onCopy,
  onCopyError,
  variant = "secondary",
  size,
  block,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const handleClick = async () => {
    try {
      await writeToClipboard(value);
      setCopied(true);
      onCopy?.(value);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), copiedTimeout);
    } catch (error) {
      onCopyError?.(error);
    }
  };

  if (iconOnly) {
    return (
      <IconButton
        {...props}
        data-slot="copy-button"
        data-copied={copied || undefined}
        aria-label={copied ? "Copied" : "Copy"}
        variant={variant}
        size={size}
        onClick={handleClick}
      >
        {copied ? (
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path
              d="M4.5 12.5 9.5 17.5 19.5 6.5"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <CopyIcon />
        )}
      </IconButton>
    );
  }

  return (
    <Button
      {...props}
      data-slot="copy-button"
      data-copied={copied || undefined}
      variant={variant}
      size={size}
      block={block}
      done={copied}
      icon={<CopyIcon />}
      onClick={handleClick}
    >
      <span aria-live="polite" aria-atomic="true">
        {copied ? copiedLabel : children}
      </span>
    </Button>
  );
}
