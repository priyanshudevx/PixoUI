"use client";

import type { ReactNode } from "react";
import { AgentAvatar } from "./agent-avatar";
import { Avatar } from "./avatar";
import { Button } from "./button";
import { CopyButton } from "./copy-button";
import { IconButton } from "./icon-button";
import { cn } from "./lib/cn";

export type ChatCardRole = "user" | "assistant" | "system";

export interface ChatCardProps {
  /**
   * Who sent the message. Drives alignment, tone and the default
   * avatar. (Named `variant`, not `role`, so it never reads as an
   * ARIA role in JSX.)
   */
  variant?: ChatCardRole;
  /** Display name. Defaults to "You" / "Assistant" / "System" per role. */
  name?: ReactNode;
  /**
   * Avatar slot. Omit for the built-in avatar (AgentAvatar for the
   * assistant, Avatar for the user, an info tile for system); pass
   * `null` to hide it entirely.
   */
  avatar?: ReactNode;
  /** Image for the built-in avatar. Ignored when `avatar` is given. */
  avatarSrc?: string;
  /** Shown next to the name. A Date is formatted as a local time. */
  timestamp?: ReactNode | Date;
  /** ISO value for the `<time>` element. Derived when `timestamp` is a Date. */
  dateTime?: string;
  /** Message content. */
  children?: ReactNode;
  /** Attachment slot (file chips, images…) under the content. */
  attachments?: ReactNode;
  /** Extra action slot, rendered after the built-in actions. */
  actions?: ReactNode;
  /**
   * Copy action. With `copyText` the built-in button writes that text
   * to the clipboard and then calls this; without it, this is called
   * directly and the host owns copying.
   */
  onCopy?: () => void;
  copyText?: string;
  /** Retry action. In the error box when `error` is set, else in the footer. */
  onRetry?: () => void;
  /** Edit action (typically for user messages). */
  onEdit?: () => void;
  copyLabel?: string;
  retryLabel?: string;
  editLabel?: string;
  /** Response is still arriving: pulsing caret, status line, aria-busy. */
  streaming?: boolean;
  streamingLabel?: ReactNode;
  /**
   * Failure state. `true` shows a generic message; a node is shown as
   * the error text in a danger box with role="alert".
   */
  error?: ReactNode | boolean;
  className?: string;
}

const roleName: Record<ChatCardRole, string> = {
  user: "You",
  assistant: "Assistant",
  system: "System",
};

const roleShell: Record<ChatCardRole, string> = {
  user: "ms-auto max-w-[85%] bg-[var(--pixoui-accent-subtle)] shadow-[inset_0_0_0_1px_var(--pixoui-accent)]",
  assistant:
    "bg-[var(--pixoui-surface)] shadow-[var(--pixoui-shadow-resting),inset_0_0_0_1px_var(--pixoui-border)]",
  system:
    "border border-dashed border-[var(--pixoui-border-strong)] bg-[var(--pixoui-surface-soft)]",
};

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

/** Original retry glyph (own drawing, currentColor). */
function RetryIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M20 12a8 8 0 1 1-2.3-5.6M20 3.5v4h-4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Original pencil glyph (own drawing, currentColor). */
function EditIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 20h4.5L20 8.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="m14.5 6.5 3 3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Original info glyph (own drawing, currentColor). */
function InfoIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 11v5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="7.8" r="1.3" fill="currentColor" />
    </svg>
  );
}

/** Original alert glyph (own drawing, currentColor). */
function AlertIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M12 4 21 20H3L12 4Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12 10v4.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="17.2" r="1.2" fill="currentColor" />
    </svg>
  );
}

/**
 * One message in a chat transcript. Role variants (user bubble,
 * assistant card, dashed system note), avatar/name/timestamp header,
 * content and attachment slots, built-in copy/retry/edit actions plus
 * a free action slot, a streaming caret + status, and an error state
 * with its own retry.
 */
export function ChatCard({
  variant: role = "assistant",
  name,
  avatar,
  avatarSrc,
  timestamp,
  dateTime,
  children,
  attachments,
  actions,
  onCopy,
  copyText,
  onRetry,
  onEdit,
  copyLabel = "Copy message",
  retryLabel = "Retry",
  editLabel = "Edit message",
  streaming = false,
  streamingLabel = "Streaming response",
  error,
  className,
}: ChatCardProps) {
  const displayName = name ?? roleName[role];
  const avatarName =
    typeof displayName === "string" ? displayName : roleName[role];
  const hasError = error !== undefined && error !== false && error !== null;
  const errorText =
    error === true ? "Something went wrong with this message." : error;

  const timestampNode =
    timestamp instanceof Date
      ? timestamp.toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
        })
      : timestamp;
  const timestampValue =
    dateTime ??
    (timestamp instanceof Date ? timestamp.toISOString() : undefined);

  const builtInAvatar =
    role === "assistant" ? (
      <AgentAvatar
        name={avatarName}
        src={avatarSrc}
        size="sm"
        state={streaming ? "working" : hasError ? "error" : undefined}
      />
    ) : role === "user" ? (
      <Avatar name={avatarName} src={avatarSrc} size="sm" />
    ) : (
      <span
        data-slot="chat-card-system-icon"
        aria-hidden="true"
        className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--pixoui-fill-soft)] text-[var(--pixoui-text-secondary)] shadow-[inset_0_0_0_1px_var(--pixoui-border)]"
      >
        <InfoIcon className="size-3.5" />
      </span>
    );

  const retryInError = hasError && onRetry !== undefined;
  const hasFooterActions =
    onCopy !== undefined ||
    copyText !== undefined ||
    (onRetry !== undefined && !retryInError) ||
    onEdit !== undefined ||
    actions !== undefined;

  return (
    <article
      data-slot="chat-card"
      data-role={role}
      data-streaming={streaming || undefined}
      data-error={hasError || undefined}
      aria-label={`${avatarName} message`}
      aria-busy={streaming || undefined}
      className={cn(
        "flex w-full flex-col gap-2 rounded-[var(--pixoui-radius-panel)] p-[var(--pixoui-card-padding)]",
        "font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
        roleShell[role],
        hasError && "shadow-[inset_0_0_0_1px_var(--pixoui-danger)]",
        className,
      )}
    >
      <header data-slot="chat-card-header" className="flex items-center gap-2">
        {avatar !== undefined ? avatar : builtInAvatar}
        <span
          data-slot="chat-card-name"
          className={cn(
            "min-w-0 truncate text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]",
            role === "system" && "text-[var(--pixoui-text-secondary)]",
          )}
        >
          {displayName}
        </span>
        <span className="flex-1" />
        {streaming ? (
          <span
            data-slot="chat-card-streaming"
            role="status"
            className="flex shrink-0 items-center gap-1.5 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-accent-strong)]"
          >
            <span
              aria-hidden="true"
              className="size-1.5 animate-pulse rounded-full bg-[var(--pixoui-accent)] motion-reduce:animate-none"
            />
            {streamingLabel}
          </span>
        ) : null}
        {timestampNode != null ? (
          <time
            data-slot="chat-card-timestamp"
            dateTime={timestampValue}
            className="shrink-0 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
          >
            {timestampNode}
          </time>
        ) : null}
      </header>

      {children != null || streaming ? (
        <div
          data-slot="chat-card-content"
          className={cn(
            "min-w-0 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
            role === "system" && "text-[var(--pixoui-text-secondary)]",
          )}
        >
          {children}
          {streaming ? (
            <span
              data-slot="chat-card-caret"
              aria-hidden="true"
              className="ms-1 inline-block h-[1em] w-[2px] translate-y-[0.15em] animate-pulse rounded-full bg-[var(--pixoui-accent)] motion-reduce:animate-none"
            />
          ) : null}
        </div>
      ) : null}

      {attachments != null ? (
        // biome-ignore lint/a11y/useSemanticElements: labelled attachment slot, not a form fieldset
        <div
          role="group"
          data-slot="chat-card-attachments"
          aria-label="Attachments"
          className="flex flex-wrap items-center gap-2"
        >
          {attachments}
        </div>
      ) : null}

      {hasError ? (
        <div
          data-slot="chat-card-error"
          role="alert"
          className="flex flex-wrap items-center gap-2 rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-danger-subtle)] px-3 py-2.5 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-danger-strong)] shadow-[inset_0_0_0_1px_var(--pixoui-danger)]"
        >
          <AlertIcon className="size-[var(--pixoui-icon-md)] shrink-0" />
          <span className="min-w-0 flex-1">{errorText}</span>
          {retryInError ? (
            <Button
              variant="ghost"
              size="xs"
              icon={<RetryIcon />}
              onClick={onRetry}
              data-slot="chat-card-retry"
            >
              {retryLabel}
            </Button>
          ) : null}
        </div>
      ) : null}

      {hasFooterActions ? (
        // biome-ignore lint/a11y/useSemanticElements: labelled message action row, not a form fieldset
        <div
          role="group"
          data-slot="chat-card-actions"
          aria-label="Message actions"
          className={cn(
            "flex flex-wrap items-center gap-1",
            role === "user" && "justify-end",
          )}
        >
          {copyText !== undefined ? (
            <CopyButton
              value={copyText}
              variant="ghost"
              size="xs"
              iconOnly
              onCopy={() => onCopy?.()}
              data-slot="chat-card-copy"
            />
          ) : onCopy ? (
            <IconButton
              variant="ghost"
              size="xs"
              aria-label={copyLabel}
              onClick={onCopy}
              data-slot="chat-card-copy"
            >
              <CopyIcon />
            </IconButton>
          ) : null}
          {onRetry && !retryInError ? (
            <IconButton
              variant="ghost"
              size="xs"
              aria-label={retryLabel}
              disabled={streaming}
              onClick={onRetry}
              data-slot="chat-card-retry"
            >
              <RetryIcon />
            </IconButton>
          ) : null}
          {onEdit ? (
            <IconButton
              variant="ghost"
              size="xs"
              aria-label={editLabel}
              disabled={streaming}
              onClick={onEdit}
              data-slot="chat-card-edit"
            >
              <EditIcon />
            </IconButton>
          ) : null}
          {actions}
        </div>
      ) : null}
    </article>
  );
}
