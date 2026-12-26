"use client";

import type { ClipboardEvent, KeyboardEvent, ReactNode, Ref } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { IconButton } from "./icon-button";
import { cn } from "./lib/cn";

/** Original send glyph (own drawing, currentColor). */
function SendGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M12 19.5v-15m0 0-6.25 6.25M12 4.5l6.25 6.25"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Original stop glyph (own drawing, currentColor). */
function StopGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />
    </svg>
  );
}

/** Original queue glyph (own drawing, currentColor): stacked lines. */
function QueueGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="M4 6.5h13M4 12h13M4 17.5h8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M19.5 15v5m-2.5-2.5h5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Original paperclip glyph (own drawing, currentColor). */
function AttachGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path
        d="m20 12.5-7.2 7.2a5 5 0 0 1-7.1-7.1l7.3-7.3a3.3 3.3 0 0 1 4.7 4.7l-7 7a1.7 1.7 0 0 1-2.4-2.4l6.2-6.2"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Original microphone glyph (own drawing, currentColor). */
function DictateGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <rect
        x="9"
        y="3"
        width="6"
        height="11"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <path
        d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Original file glyph (own drawing, currentColor). */
function FileGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4">
      <path
        d="M7 3.5h6L18 8.5v12H7Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M13 3.5v5h5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type ChatComposerStatus = "ready" | "submitted" | "streaming" | "error";

export interface ChatComposerAttachment {
  id: string;
  name: string;
  status?: "uploading" | "ready" | "error";
  /** Upload progress 0–100, shown while `status="uploading"`. */
  progress?: number;
}

export interface ChatComposerDraft {
  text: string;
  quote?: string;
  files: ChatComposerAttachment[];
}

export interface ChatComposerProps {
  value?: string;
  /** Initial text when uncontrolled. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /**
   * Called with the draft on send. Return `false` to veto clearing the
   * draft (e.g. validation failed); otherwise the box clears.
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: returning nothing means "clear"; only an explicit false vetoes
  onSubmit?: (draft: ChatComposerDraft) => boolean | void;
  /**
   * Called when the user queues a message while the agent is working.
   * Defaults to `onSubmit`. Returning `false` vetoes clearing.
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: returning nothing means "clear"; only an explicit false vetoes
  onQueue?: (draft: ChatComposerDraft) => boolean | void;
  /**
   * Chat status. `submitted`/`streaming`: the send control becomes Stop,
   * or Queue once the user types. `error`: the box is ringed as failed
   * and sending is available again. Defaults to `ready`.
   */
  status?: ChatComposerStatus;
  disabled?: boolean;
  /** Called by the Stop control, and by Escape while working. */
  onStop?: () => void;
  /** ArrowUp in an empty box asks to edit the last message. */
  onEditLast?: () => void;
  placeholder?: string;
  /** Quoted text shown above the input and sent with the draft. */
  quote?: string;
  onClearQuote?: () => void;
  /** Attachments the host is uploading/holding; rendered as file chips. */
  attachments?: ChatComposerAttachment[];
  onRemoveAttachment?: (id: string) => void;
  /**
   * Picked, dropped or pasted files are reported here (uploads are the
   * host app's job). When set without `onAttach`, the attach button opens
   * a native file picker. Reports are capped at `maxFiles` total.
   */
  onFiles?: (files: File[]) => void;
  /** Maximum attachments. Defaults to 6. */
  maxFiles?: number;
  /** When set, the attach button calls this instead of opening a picker. */
  onAttach?: () => void;
  attachLabel?: string;
  /** Replaces the default attach button (e.g. an upload menu trigger). */
  attachSlot?: ReactNode;
  /** Slot next to attach, e.g. a mention picker trigger. */
  mentionSlot?: ReactNode;
  /** Slot for tool/source toggles. */
  toolsSlot?: ReactNode;
  /** Slot for the host's model picker control. */
  modelSlot?: ReactNode;
  /**
   * Reasoning effort on a 0–3 scale. When set, a compact bars control is
   * rendered (filled bars = effort + 1) that cycles on click; it hides
   * when the composer is narrow.
   */
  effort?: 0 | 1 | 2 | 3;
  onEffortChange?: (effort: 0 | 1 | 2 | 3) => void;
  /**
   * Tray below the box (coding-agent context): folder, branch and
   * permission controls. Each part disappears when omitted; with none of
   * them (and no `tray`) there is no tray. As the composer narrows,
   * branch hides first, then folder.
   */
  folderSlot?: ReactNode;
  branchSlot?: ReactNode;
  permissionSlot?: ReactNode;
  /** Extra tray content, after the folder/branch/permission slots. */
  tray?: ReactNode;
  /**
   * Character cap. Defaults to 2000; pass `null` for no cap. The count
   * shows when a cap is passed explicitly or the draft nears it.
   */
  maxLength?: number | null;
  /** Textarea height cap in px before it scrolls. Defaults to 200. */
  maxHeight?: number;
  /**
   * Long-paste hook: called when pasted text exceeds
   * `longPasteThreshold`. Return `true` to intercept the paste (e.g. turn
   * it into an attachment) instead of inserting it.
   */
  // biome-ignore lint/suspicious/noConfusingVoidType: returning nothing lets the paste through; only true intercepts
  onLongPaste?: (text: string) => boolean | void;
  longPasteThreshold?: number;
  /**
   * Dictation hook: renders a mic toggle. Speech recognition itself is
   * the host app's job; feed transcripts back through `value`.
   */
  onDictate?: () => void;
  dictating?: boolean;
  onCancelDictation?: () => void;
  dictateLabel?: string;
  /** Typing `/` or `@` at a word boundary reports the trigger. */
  onCommandTrigger?: (trigger: "/" | "@") => void;
  /** Cmd/Ctrl+K focuses the box. Defaults to true; disable if the host
   * app owns that shortcut or several composers share a page. */
  focusShortcut?: boolean;
  sendLabel?: string;
  stopLabel?: string;
  queueLabel?: string;
  "aria-label"?: string;
  id?: string;
  name?: string;
  ref?: Ref<HTMLTextAreaElement>;
  className?: string;
  textareaClassName?: string;
}

/**
 * Full agent chat input: an auto-growing textarea (Enter sends,
 * Shift+Enter adds a line, IME composition is respected) with
 * attachments, model/effort and tool slots in the box, and an optional
 * folder/branch/permission tray below it. Optional parts disappear when
 * their props are omitted.
 */
export function ChatComposer({
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onQueue,
  status = "ready",
  disabled = false,
  onStop,
  onEditLast,
  placeholder = "Message…",
  quote,
  onClearQuote,
  attachments = [],
  onRemoveAttachment,
  onFiles,
  maxFiles = 6,
  onAttach,
  attachLabel = "Attach file",
  attachSlot,
  mentionSlot,
  toolsSlot,
  modelSlot,
  effort,
  onEffortChange,
  folderSlot,
  branchSlot,
  permissionSlot,
  tray,
  maxLength,
  maxHeight = 200,
  onLongPaste,
  longPasteThreshold = 2000,
  onDictate,
  dictating = false,
  onCancelDictation,
  dictateLabel = "Dictate",
  onCommandTrigger,
  focusShortcut = true,
  sendLabel = "Send message",
  stopLabel = "Stop generating",
  queueLabel = "Queue message",
  "aria-label": ariaLabel = "Message",
  id,
  name,
  ref,
  className,
  textareaClassName,
}: ChatComposerProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const [dragging, setDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const current = value !== undefined ? value : uncontrolled;
  const working = status === "submitted" || status === "streaming";
  const hasText = current.trim().length > 0;
  const cap = maxLength === null ? undefined : (maxLength ?? 2000);
  const showCount =
    cap !== undefined &&
    (maxLength !== undefined || current.length >= cap * 0.9);
  const hasTray =
    folderSlot != null ||
    branchSlot != null ||
    permissionSlot != null ||
    tray != null;

  // Auto-grow: reset to auto, then fit content up to the cap.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `current` is the resize trigger; the effect reads the DOM node, not the string
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    const next = Math.min(textarea.scrollHeight, maxHeight);
    textarea.style.height = `${next}px`;
    textarea.style.overflowY =
      textarea.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [current, maxHeight]);

  useEffect(() => {
    if (!focusShortcut) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        textareaRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [focusShortcut]);

  const setValue = (next: string) => {
    if (value === undefined) setUncontrolled(next);
    onValueChange?.(next);
    if (onCommandTrigger && next.length === current.length + 1) {
      const typed = next[next.length - 1];
      const before = next[next.length - 2];
      if (
        (typed === "/" || typed === "@") &&
        (before === undefined || /\s/.test(before))
      ) {
        onCommandTrigger(typed);
      }
    }
  };

  const submit = () => {
    if (disabled || !hasText) return;
    const draft: ChatComposerDraft = {
      text: current.trim(),
      quote,
      files: attachments,
    };
    const handler = working ? (onQueue ?? onSubmit) : onSubmit;
    if (handler?.(draft) !== false) {
      setValue("");
      if (quote !== undefined) onClearQuote?.();
    }
  };

  const reportFiles = (files: File[]) => {
    if (!onFiles || files.length === 0) return;
    const room = Math.max(0, maxFiles - attachments.length);
    if (room > 0) onFiles(files.slice(0, room));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Escape") {
      if (dictating) onCancelDictation?.();
      else if (working) onStop?.();
      return;
    }
    if (event.key === "ArrowUp" && current.length === 0 && onEditLast) {
      event.preventDefault();
      onEditLast();
      return;
    }
    if (event.key !== "Enter" || event.shiftKey) return;
    // Never send mid-IME-composition (e.g. confirming a candidate).
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    submit();
  };

  const handlePaste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const files = Array.from(event.clipboardData.files);
    if (files.length > 0 && onFiles) {
      event.preventDefault();
      reportFiles(files);
      return;
    }
    const text = event.clipboardData.getData("text");
    if (onLongPaste && text.length > longPasteThreshold) {
      if (onLongPaste(text) === true) event.preventDefault();
    }
  };

  // Drop target is the whole box; bound imperatively so the static
  // container carries no interactive handlers of its own.
  useEffect(() => {
    const box = boxRef.current;
    if (!box || !onFiles) return;
    const onDragOver = (event: globalThis.DragEvent) => {
      event.preventDefault();
      setDragging(true);
    };
    const onDragLeave = () => setDragging(false);
    const onDrop = (event: globalThis.DragEvent) => {
      event.preventDefault();
      setDragging(false);
      if (!disabled && event.dataTransfer) {
        reportFiles(Array.from(event.dataTransfer.files));
      }
    };
    box.addEventListener("dragover", onDragOver);
    box.addEventListener("dragleave", onDragLeave);
    box.addEventListener("drop", onDrop);
    return () => {
      box.removeEventListener("dragover", onDragOver);
      box.removeEventListener("dragleave", onDragLeave);
      box.removeEventListener("drop", onDrop);
    };
  });

  const action = working ? (hasText ? "queue" : "stop") : "send";

  return (
    <div
      data-slot="chat-composer"
      data-status={status}
      className={cn("@container flex w-full min-w-0 flex-col", className)}
    >
      <div
        ref={boxRef}
        data-slot="chat-composer-box"
        data-dragging={dragging || undefined}
        className={cn(
          "flex w-full min-w-0 flex-col gap-1 px-2 pt-2 pb-2",
          "rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-field)]",
          "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)]",
          "leading-[var(--pixoui-leading-body)] text-[var(--pixoui-foreground)]",
          status === "error"
            ? "shadow-[inset_0_0_0_1px_var(--pixoui-danger)]"
            : "shadow-[inset_0_0_0_1px_var(--pixoui-border)]",
          "hover:shadow-[inset_0_0_0_1px_var(--pixoui-border-strong)]",
          "has-[:focus-visible]:shadow-[inset_0_0_0_1px_var(--pixoui-accent),0_0_0_2px_var(--pixoui-accent-subtle)]",
          dragging &&
            "shadow-[inset_0_0_0_1px_var(--pixoui-accent),0_0_0_2px_var(--pixoui-accent-subtle)]",
          "motion-safe:transition-[box-shadow,background-color] motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
          disabled && "opacity-[var(--pixoui-disabled-opacity)]",
        )}
      >
        {quote !== undefined ? (
          <div
            data-slot="chat-composer-quote"
            className="mx-1 flex min-w-0 items-start gap-2 rounded-[var(--pixoui-radius-row)] bg-[var(--pixoui-fill-soft)] px-2.5 py-1.5 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)]"
          >
            <span className="min-w-0 flex-1 truncate">{quote}</span>
            {onClearQuote ? (
              <button
                type="button"
                data-slot="chat-composer-quote-clear"
                aria-label="Remove quote"
                onClick={onClearQuote}
                className="shrink-0 cursor-pointer rounded-full px-1 text-[var(--pixoui-text-muted)] hover:text-[var(--pixoui-foreground)] focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="size-3"
                >
                  <path
                    d="m4.5 4.5 7 7m0-7-7 7"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            ) : null}
          </div>
        ) : null}
        {attachments.length > 0 ? (
          <ul
            data-slot="chat-composer-attachments"
            className="mx-1 flex flex-wrap gap-1.5"
          >
            {attachments.map((file) => (
              <li
                key={file.id}
                data-slot="chat-composer-attachment"
                data-status={file.status ?? "ready"}
                className="relative flex max-w-48 min-w-0 items-center gap-1.5 overflow-hidden rounded-[var(--pixoui-radius-row)] bg-[var(--pixoui-surface)] px-2 py-1.5 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)] shadow-[inset_0_0_0_1px_var(--pixoui-border)]"
              >
                <span className="shrink-0 text-[var(--pixoui-text-muted)]">
                  <FileGlyph />
                </span>
                <span className="min-w-0 truncate">{file.name}</span>
                {file.status === "error" ? (
                  <span className="shrink-0 text-[var(--pixoui-danger-strong)]">
                    Failed
                  </span>
                ) : null}
                {onRemoveAttachment ? (
                  <button
                    type="button"
                    data-slot="chat-composer-attachment-remove"
                    aria-label={`Remove ${file.name}`}
                    onClick={() => onRemoveAttachment(file.id)}
                    className="shrink-0 cursor-pointer rounded-full px-0.5 text-[var(--pixoui-text-muted)] hover:text-[var(--pixoui-foreground)] focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      className="size-3"
                    >
                      <path
                        d="m4.5 4.5 7 7m0-7-7 7"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                ) : null}
                {file.status === "uploading" ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-[var(--pixoui-fill-soft)]"
                  >
                    <span
                      className="block h-full bg-[var(--pixoui-accent)] motion-safe:transition-[width] motion-safe:duration-[var(--pixoui-duration-hover-out)]"
                      style={{
                        width: `${Math.min(100, Math.max(0, file.progress ?? 0))}%`,
                      }}
                    />
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        <textarea
          ref={(node) => {
            textareaRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          data-slot="chat-composer-input"
          id={id}
          name={name}
          rows={1}
          value={current}
          disabled={disabled}
          placeholder={placeholder}
          maxLength={cap}
          aria-label={ariaLabel}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          style={{ maxHeight }}
          className={cn(
            "w-full min-w-0 resize-none bg-transparent px-2 pt-1.5 outline-none",
            "placeholder:text-[var(--pixoui-text-faint)]",
            "disabled:cursor-not-allowed",
            textareaClassName,
          )}
        />
        <div
          data-slot="chat-composer-toolbar"
          className="flex min-w-0 items-center gap-1"
        >
          {attachSlot ??
            (onAttach || onFiles ? (
              <IconButton
                data-slot="chat-composer-attach"
                aria-label={attachLabel}
                variant="ghost"
                size="md"
                disabled={disabled}
                onClick={() =>
                  onAttach ? onAttach() : fileInputRef.current?.click()
                }
              >
                <AttachGlyph />
              </IconButton>
            ) : null)}
          {onFiles ? (
            <input
              ref={fileInputRef}
              data-slot="chat-composer-file-input"
              type="file"
              multiple
              hidden
              aria-hidden="true"
              tabIndex={-1}
              onChange={(event) => {
                reportFiles(Array.from(event.target.files ?? []));
                event.target.value = "";
              }}
            />
          ) : null}
          {mentionSlot}
          {toolsSlot}
          {modelSlot}
          {effort !== undefined ? (
            <button
              type="button"
              data-slot="chat-composer-effort"
              aria-label={`Effort level ${effort} of 3. Activate to change.`}
              disabled={disabled}
              onClick={() =>
                onEffortChange?.(((effort + 1) % 4) as 0 | 1 | 2 | 3)
              }
              className="flex h-[var(--pixoui-control-md)] shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--pixoui-radius-button)] px-2 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-secondary)] hover:bg-[var(--pixoui-fill-soft)] hover:text-[var(--pixoui-foreground)] focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)] disabled:cursor-not-allowed @max-[24rem]:hidden"
            >
              <span aria-hidden="true" className="flex items-end gap-0.5">
                {[0, 1, 2, 3].map((level) => (
                  <span
                    key={level}
                    className={cn(
                      "w-1 rounded-full",
                      level <= effort
                        ? "bg-[var(--pixoui-accent)]"
                        : "bg-[var(--pixoui-border-strong)]",
                    )}
                    style={{ height: 4 + level * 3 }}
                  />
                ))}
              </span>
              Effort
            </button>
          ) : null}
          <span className="flex-1" />
          {showCount ? (
            <span
              data-slot="chat-composer-count"
              className="px-1 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-faint)] tabular-nums"
            >
              {current.length}/{cap}
            </span>
          ) : null}
          {onDictate ? (
            <IconButton
              data-slot="chat-composer-dictate"
              aria-label={dictateLabel}
              aria-pressed={dictating}
              variant={dictating ? "subtle" : "ghost"}
              size="md"
              disabled={disabled}
              onClick={onDictate}
            >
              <DictateGlyph />
            </IconButton>
          ) : null}
          {action === "stop" ? (
            <IconButton
              data-slot="chat-composer-stop"
              aria-label={stopLabel}
              variant="primary"
              size="md"
              disabled={disabled}
              onClick={onStop}
            >
              <StopGlyph />
            </IconButton>
          ) : action === "queue" ? (
            <IconButton
              data-slot="chat-composer-queue"
              aria-label={queueLabel}
              variant="primary"
              size="md"
              disabled={disabled}
              onClick={submit}
            >
              <QueueGlyph />
            </IconButton>
          ) : (
            <IconButton
              data-slot="chat-composer-send"
              aria-label={sendLabel}
              variant="primary"
              size="md"
              disabled={disabled || !hasText}
              onClick={submit}
            >
              <SendGlyph />
            </IconButton>
          )}
        </div>
      </div>
      {hasTray ? (
        <div
          data-slot="chat-composer-tray"
          className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-2 pt-1.5 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] text-[var(--pixoui-text-muted)]"
        >
          {folderSlot != null ? (
            <span
              data-slot="chat-composer-folder"
              className="min-w-0 @max-[24rem]:hidden"
            >
              {folderSlot}
            </span>
          ) : null}
          {branchSlot != null ? (
            <span
              data-slot="chat-composer-branch"
              className="min-w-0 @max-[32rem]:hidden"
            >
              {branchSlot}
            </span>
          ) : null}
          {permissionSlot != null ? (
            <span data-slot="chat-composer-permission" className="min-w-0">
              {permissionSlot}
            </span>
          ) : null}
          {tray}
        </div>
      ) : null}
    </div>
  );
}
