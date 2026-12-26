"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { cn } from "./lib/cn";

export type FileEditStatus = "pending" | "accepted" | "rejected";

export interface FileEdit {
  /** Stable key; defaults to the path. */
  id?: string;
  path: string;
  additions?: number;
  deletions?: number;
  /**
   * Review state. Omit for internal state (accept/reject update the
   * row immediately); pass it to control the row from the host.
   */
  status?: FileEditStatus;
  /** Expanded detail slot — typically an InlineDiff for this file. */
  children?: ReactNode;
}

export interface FileEditsProps {
  files: FileEdit[];
  /** Header label. Defaults to "File changes". */
  title?: ReactNode;
  onAccept?: (file: FileEdit) => void;
  onReject?: (file: FileEdit) => void;
  /** Bulk actions; the buttons only render when a handler is given. */
  onAcceptAll?: () => void;
  onRejectAll?: () => void;
  /** Start every file with detail expanded. Defaults to false. */
  defaultExpanded?: boolean;
  "aria-label"?: string;
  className?: string;
}

const statusBadge: Record<
  FileEditStatus,
  { tone: "accent" | "success" | "danger"; label: string }
> = {
  pending: { tone: "accent", label: "Pending" },
  accepted: { tone: "success", label: "Accepted" },
  rejected: { tone: "danger", label: "Rejected" },
};

/** Original file glyph (own drawing, currentColor). */
function FileIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="M7 3.5h6L18 8v12a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5A1.5 1.5 0 0 1 7 3.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M13 3.5V8h5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Original chevron glyph (own drawing, currentColor). */
function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
    >
      <path
        d="m9 5 7 7-7 7"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function fileKey(file: FileEdit): string {
  return file.id ?? file.path;
}

/**
 * Review list for agent-made file edits: a summary header with total
 * +adds/-dels and optional accept-all/reject-all, then one row per
 * file with its counts, status badge, accept/reject actions and an
 * expandable detail slot (drop an InlineDiff in `children`).
 * Per-file status is controlled when `status` is passed, internal
 * otherwise; callbacks always fire.
 */
export function FileEdits({
  files,
  title = "File changes",
  onAccept,
  onReject,
  onAcceptAll,
  onRejectAll,
  defaultExpanded = false,
  "aria-label": ariaLabel,
  className,
}: FileEditsProps) {
  const baseId = useId().replace(/:/g, "");
  const [internalStatus, setInternalStatus] = useState<
    ReadonlyMap<string, FileEditStatus>
  >(() => new Map());
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() =>
    defaultExpanded
      ? new Set(files.filter((file) => file.children).map(fileKey))
      : new Set(),
  );

  const statusOf = (file: FileEdit): FileEditStatus =>
    file.status ?? internalStatus.get(fileKey(file)) ?? "pending";

  const totalAdditions = files.reduce(
    (sum, file) => sum + (file.additions ?? 0),
    0,
  );
  const totalDeletions = files.reduce(
    (sum, file) => sum + (file.deletions ?? 0),
    0,
  );
  const pendingCount = files.filter(
    (file) => statusOf(file) === "pending",
  ).length;
  const acceptedCount = files.filter(
    (file) => statusOf(file) === "accepted",
  ).length;
  const rejectedCount = files.filter(
    (file) => statusOf(file) === "rejected",
  ).length;

  const decide = (file: FileEdit, status: "accepted" | "rejected") => {
    if (file.status === undefined) {
      setInternalStatus((current) => {
        const next = new Map(current);
        next.set(fileKey(file), status);
        return next;
      });
    }
    if (status === "accepted") onAccept?.(file);
    else onReject?.(file);
  };

  const decideAll = (status: "accepted" | "rejected") => {
    setInternalStatus((current) => {
      const next = new Map(current);
      for (const file of files) {
        if (file.status === undefined && statusOf(file) === "pending") {
          next.set(fileKey(file), status);
        }
      }
      return next;
    });
    if (status === "accepted") onAcceptAll?.();
    else onRejectAll?.();
  };

  const toggle = (key: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: labelled file-review region, not a form fieldset
    <div
      role="group"
      data-slot="file-edits"
      aria-label={ariaLabel ?? "File changes"}
      className={cn(
        "w-full overflow-hidden rounded-[var(--pixoui-radius-panel)]",
        "border border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-surface)]",
        "font-[family-name:var(--pixoui-font-sans)] text-[var(--pixoui-foreground)]",
        className,
      )}
    >
      <div
        data-slot="file-edits-header"
        className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-surface-soft)] px-3.5 py-2.5"
      >
        <p className="text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] font-[var(--pixoui-weight-medium)]">
          {title}
        </p>
        <p
          data-slot="file-edits-summary"
          className="text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums text-[var(--pixoui-text-muted)]"
        >
          {files.length} {files.length === 1 ? "file" : "files"}{" "}
          <span className="font-[var(--pixoui-weight-medium)] text-[var(--pixoui-success-strong)]">
            +{totalAdditions}
          </span>{" "}
          <span className="font-[var(--pixoui-weight-medium)] text-[var(--pixoui-danger-strong)]">
            -{totalDeletions}
          </span>
          {files.length > 0 ? (
            <>
              {" · "}
              {pendingCount} pending, {acceptedCount} accepted, {rejectedCount}{" "}
              rejected
            </>
          ) : null}
        </p>
        <span className="flex-1" />
        {pendingCount > 0 && (onAcceptAll || onRejectAll) ? (
          <div data-slot="file-edits-bulk" className="flex items-center gap-2">
            {onRejectAll ? (
              <Button
                variant="ghost"
                size="xs"
                onClick={() => decideAll("rejected")}
              >
                Reject all
              </Button>
            ) : null}
            {onAcceptAll ? (
              <Button
                variant="secondary"
                size="xs"
                onClick={() => decideAll("accepted")}
              >
                Accept all
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
      {files.length === 0 ? (
        <p
          data-slot="file-edits-empty"
          className="px-3.5 py-3 text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)] text-[var(--pixoui-text-muted)]"
        >
          No file changes
        </p>
      ) : (
        <ul data-slot="file-edits-list" className="flex flex-col">
          {files.map((file) => {
            const key = fileKey(file);
            const status = statusOf(file);
            const badge = statusBadge[status];
            const hasDetail = file.children !== undefined;
            const isExpanded = hasDetail && expanded.has(key);
            const detailId = `pixoui-file-edit-${baseId}-${key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
            const canDecide =
              status === "pending" &&
              (file.status === undefined || onAccept || onReject);
            const rowContent = (
              <>
                {hasDetail ? (
                  <ChevronIcon
                    className={cn(
                      "size-[var(--pixoui-icon-sm)] shrink-0 text-[var(--pixoui-text-muted)]",
                      "motion-safe:transition-transform motion-safe:duration-[var(--pixoui-duration-hover-in)] motion-safe:ease-[var(--pixoui-ease-out)]",
                      isExpanded && "rotate-90",
                    )}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="w-[var(--pixoui-icon-sm)] shrink-0"
                  />
                )}
                <FileIcon className="size-[var(--pixoui-icon-sm)] shrink-0 text-[var(--pixoui-text-muted)]" />
                <span
                  data-slot="file-edits-path"
                  className={cn(
                    "min-w-0 flex-1 truncate text-left font-[family-name:var(--pixoui-font-mono)] font-[var(--pixoui-weight-mono)]",
                    "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
                    status === "rejected" &&
                      "text-[var(--pixoui-text-muted)] line-through",
                  )}
                >
                  {file.path}
                </span>
                <span
                  data-slot="file-edits-counts"
                  className="flex shrink-0 items-center gap-2 text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)] tabular-nums"
                >
                  <span className="text-[var(--pixoui-success-strong)]">
                    <span className="sr-only">
                      {file.additions ?? 0} additions
                    </span>
                    <span aria-hidden="true">+{file.additions ?? 0}</span>
                  </span>
                  <span className="text-[var(--pixoui-danger-strong)]">
                    <span className="sr-only">
                      {file.deletions ?? 0} deletions
                    </span>
                    <span aria-hidden="true">-{file.deletions ?? 0}</span>
                  </span>
                </span>
                <span data-slot="file-edits-status">
                  <Badge tone={badge.tone} size="sm">
                    {badge.label}
                  </Badge>
                </span>
              </>
            );
            return (
              <li
                key={key}
                data-slot="file-edits-item"
                data-status={status}
                className="border-b border-[var(--pixoui-border-subtle)] last:border-b-0"
              >
                <div className="flex items-center gap-2 px-3.5 py-2">
                  {hasDetail ? (
                    <button
                      type="button"
                      data-slot="file-edits-toggle"
                      aria-expanded={isExpanded}
                      aria-controls={detailId}
                      aria-label={`${isExpanded ? "Hide" : "Show"} changes to ${file.path}`}
                      onClick={() => toggle(key)}
                      className={cn(
                        "flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[var(--pixoui-radius-row)] px-1 py-0.5",
                        "hover:bg-[var(--pixoui-fill-soft)]",
                        "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
                      )}
                    >
                      {rowContent}
                    </button>
                  ) : (
                    <div className="flex min-w-0 flex-1 items-center gap-2 px-1 py-0.5">
                      {rowContent}
                    </div>
                  )}
                  {canDecide ? (
                    <div
                      data-slot="file-edits-actions"
                      className="flex shrink-0 items-center gap-1.5"
                    >
                      <Button
                        variant="ghost"
                        size="xs"
                        aria-label={`Reject changes to ${file.path}`}
                        onClick={() => decide(file, "rejected")}
                      >
                        Reject
                      </Button>
                      <Button
                        variant="secondary"
                        size="xs"
                        aria-label={`Accept changes to ${file.path}`}
                        onClick={() => decide(file, "accepted")}
                      >
                        Accept
                      </Button>
                    </div>
                  ) : null}
                </div>
                {hasDetail && isExpanded ? (
                  <div
                    id={detailId}
                    data-slot="file-edits-detail"
                    className="px-3.5 pb-3"
                  >
                    {file.children}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
