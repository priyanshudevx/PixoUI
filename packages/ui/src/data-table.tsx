"use client";

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "./button";
import { cn } from "./lib/cn";

export type DataTableSortDirection = "asc" | "desc";

export interface DataTableSort {
  key: string;
  direction: DataTableSortDirection;
}

export interface DataTableColumn<T> {
  /** Stable column id; also the sort key. */
  key: string;
  header: ReactNode;
  /** Cell value. Strings/numbers also drive sorting when sortable. */
  accessor?: (row: T) => ReactNode;
  /** Custom cell renderer; wins over `accessor` for display. */
  render?: (row: T, rowIndex: number) => ReactNode;
  sortable?: boolean;
  /**
   * Value used for sorting when the accessor is not a plain string/number
   * (or a render-only column needs sorting).
   */
  sortValue?: (row: T) => string | number | null | undefined;
  align?: "start" | "center" | "end";
  /** CSS width for the column, e.g. 160 or "20%". */
  width?: string | number;
  headerClassName?: string;
  cellClassName?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  /** Stable row identity for selection/keys. Defaults to the row index. */
  rowKey?: (row: T, rowIndex: number) => string | number;
  /** Visible caption above the table. */
  caption?: ReactNode;
  /** Accessible name when there is no visible caption. */
  "aria-label"?: string;
  /** Shown as a single full-width row when `data` is empty. */
  emptyMessage?: ReactNode;
  /** Checkbox column with a select-all header checkbox. */
  selectable?: boolean;
  /** Controlled selection (row keys). */
  selectedKeys?: ReadonlySet<string | number> | readonly (string | number)[];
  defaultSelectedKeys?: readonly (string | number)[];
  onSelectionChange?: (selectedKeys: Set<string | number>) => void;
  /** Accessible name for a row's checkbox. Defaults to "Select row N". */
  getRowLabel?: (row: T, rowIndex: number) => string;
  density?: "comfortable" | "compact";
  /** Header stays pinned while the table body scrolls. Default true. */
  stickyHeader?: boolean;
  /** Constrains the scroll area so the sticky header has room to pin. */
  maxHeight?: string | number;
  /** Rows per page. Omit to show every row (no pagination bar). */
  pageSize?: number;
  /** Controlled page, 1-based. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  defaultSort?: DataTableSort | null;
  onSortChange?: (sort: DataTableSort | null) => void;
  /** Row click (checkbox clicks do not trigger it). */
  onRowClick?: (row: T, rowIndex: number) => void;
  className?: string;
  containerClassName?: string;
}

/** Original sort glyphs (own drawing, currentColor). */
function SortGlyph({
  direction,
}: {
  direction: DataTableSortDirection | null;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={cn(
        "size-3.5 shrink-0",
        direction
          ? "text-[var(--pixoui-accent-strong)]"
          : "text-[var(--pixoui-text-faint)]",
      )}
    >
      {direction !== "desc" ? (
        <path
          d="M7 14.5 12 8l5 6.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={direction === "asc" ? 1 : 0.7}
        />
      ) : null}
      {direction !== "asc" ? (
        <path
          d="M7 9.5 12 16l5-6.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={direction === "desc" ? 1 : 0.7}
        />
      ) : null}
    </svg>
  );
}

function compareValues(
  a: string | number | null | undefined,
  b: string | number | null | undefined,
): number {
  if (a === null || a === undefined)
    return b === null || b === undefined ? 0 : 1;
  if (b === null || b === undefined) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), undefined, {
    numeric: true,
    sensitivity: "base",
  });
}

const alignClassName = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
} as const;

const checkboxClassName = [
  "size-4 shrink-0 cursor-pointer accent-[var(--pixoui-accent)]",
  "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
].join(" ");

/**
 * Config-driven table: sortable columns (asc → desc → none), optional
 * row selection over the full dataset, and optional client pagination
 * over the sorted rows. Sorting and selection always apply to all of
 * `data`; pagination only windows what is displayed.
 */
export function DataTable<T>({
  columns,
  data,
  rowKey,
  caption,
  "aria-label": ariaLabel,
  emptyMessage = "No rows to show.",
  selectable = false,
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  getRowLabel,
  density = "comfortable",
  stickyHeader = true,
  maxHeight,
  pageSize,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  defaultSort = null,
  onSortChange,
  onRowClick,
  className,
  containerClassName,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<DataTableSort | null>(defaultSort);
  const [internalPage, setInternalPage] = useState(defaultPage);
  const [internalSelection, setInternalSelection] = useState<
    Set<string | number>
  >(() => new Set(defaultSelectedKeys ?? []));

  const selection = useMemo<ReadonlySet<string | number>>(
    () =>
      selectedKeys === undefined
        ? internalSelection
        : new Set(selectedKeys as Iterable<string | number>),
    [selectedKeys, internalSelection],
  );

  const keyOf = (row: T, index: number): string | number =>
    rowKey ? rowKey(row, index) : index;

  const sorted = useMemo(() => {
    const indexed = data.map((row, index) => ({ row, index }));
    if (!sort) return indexed;
    const column = columns.find((col) => col.key === sort.key);
    if (!column) return indexed;
    const sortValueOf = (row: T): string | number | null | undefined => {
      if (column.sortValue) return column.sortValue(row);
      const value = column.accessor?.(row);
      return typeof value === "string" || typeof value === "number"
        ? value
        : null;
    };
    const factor = sort.direction === "asc" ? 1 : -1;
    return [...indexed].sort(
      (a, b) => factor * compareValues(sortValueOf(a.row), sortValueOf(b.row)),
    );
  }, [data, columns, sort]);

  const totalPages =
    pageSize && pageSize > 0
      ? Math.max(1, Math.ceil(sorted.length / pageSize))
      : 1;
  const requestedPage = pageProp ?? internalPage;
  const page = Math.min(Math.max(1, requestedPage), totalPages);
  const visible =
    pageSize && pageSize > 0
      ? sorted.slice((page - 1) * pageSize, page * pageSize)
      : sorted;

  const setPage = (next: number) => {
    const clamped = Math.min(Math.max(1, next), totalPages);
    if (pageProp === undefined) setInternalPage(clamped);
    onPageChange?.(clamped);
  };

  const toggleSort = (column: DataTableColumn<T>) => {
    const next: DataTableSort | null =
      sort?.key !== column.key
        ? { key: column.key, direction: "asc" }
        : sort.direction === "asc"
          ? { key: column.key, direction: "desc" }
          : null;
    setSort(next);
    onSortChange?.(next);
  };

  const allKeys = data.map((row, index) => keyOf(row, index));
  const selectedCount = allKeys.filter((key) => selection.has(key)).length;
  const allSelected = data.length > 0 && selectedCount === data.length;
  const someSelected = selectedCount > 0 && !allSelected;

  const selectAllRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  const updateSelection = (next: Set<string | number>) => {
    if (selectedKeys === undefined) setInternalSelection(next);
    onSelectionChange?.(next);
  };

  const toggleRow = (key: string | number, checked: boolean) => {
    const next = new Set(selection);
    if (checked) next.add(key);
    else next.delete(key);
    updateSelection(next);
  };

  const toggleAll = (checked: boolean) => {
    updateSelection(checked ? new Set(allKeys) : new Set());
  };

  const cellPadding = density === "compact" ? "px-3 py-1.5" : "px-3.5 py-2.5";
  const columnCount = columns.length + (selectable ? 1 : 0);
  const rangeStart =
    sorted.length === 0 ? 0 : (page - 1) * (pageSize ?? sorted.length) + 1;
  const rangeEnd = Math.min(sorted.length, page * (pageSize ?? sorted.length));

  const containerStyle: CSSProperties | undefined =
    maxHeight !== undefined ? { maxHeight } : undefined;

  return (
    <div
      data-slot="data-table"
      className={cn("flex flex-col gap-2", className)}
    >
      <div
        data-slot="data-table-scroll"
        style={containerStyle}
        className={cn(
          "overflow-auto rounded-[var(--pixoui-radius-surface)] bg-[var(--pixoui-surface)]",
          "shadow-[inset_0_0_0_1px_var(--pixoui-border-subtle)]",
          containerClassName,
        )}
      >
        <table
          aria-label={caption === undefined ? ariaLabel : undefined}
          className={cn(
            "w-full border-collapse",
            "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-body)] leading-[var(--pixoui-leading-body)]",
            "text-[var(--pixoui-foreground)]",
          )}
        >
          {caption !== undefined ? (
            <caption className="px-3.5 pt-3 pb-1 text-start font-[var(--pixoui-weight-medium)]">
              {caption}
            </caption>
          ) : null}
          <thead>
            <tr>
              {selectable ? (
                <th
                  scope="col"
                  className={cn(
                    cellPadding,
                    "w-10 border-b border-solid border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-surface-soft)]",
                    stickyHeader && "sticky top-0 z-10",
                  )}
                >
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    aria-label="Select all rows"
                    checked={allSelected}
                    disabled={data.length === 0}
                    onChange={(event) => toggleAll(event.target.checked)}
                    className={checkboxClassName}
                  />
                </th>
              ) : null}
              {columns.map((column) => {
                const isSorted = sort?.key === column.key;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    aria-sort={
                      column.sortable
                        ? isSorted
                          ? sort.direction === "asc"
                            ? "ascending"
                            : "descending"
                          : "none"
                        : undefined
                    }
                    style={
                      column.width !== undefined
                        ? { width: column.width }
                        : undefined
                    }
                    className={cn(
                      cellPadding,
                      alignClassName[column.align ?? "start"],
                      "border-b border-solid border-[var(--pixoui-border-subtle)] bg-[var(--pixoui-surface-soft)]",
                      "text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
                      "font-[var(--pixoui-weight-medium)] whitespace-nowrap text-[var(--pixoui-text-muted)]",
                      stickyHeader && "sticky top-0 z-10",
                      column.headerClassName,
                    )}
                  >
                    {column.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1 rounded-[var(--pixoui-radius-row)]",
                          "hover:text-[var(--pixoui-foreground)]",
                          "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]",
                          column.align === "end" && "flex-row-reverse",
                        )}
                      >
                        {column.header}
                        <SortGlyph
                          direction={isSorted ? sort.direction : null}
                        />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={columnCount}
                  className="px-3.5 py-8 text-center text-[var(--pixoui-text-muted)]"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              visible.map(({ row, index }) => {
                const key = keyOf(row, index);
                const isSelected = selection.has(key);
                return (
                  <tr
                    key={key}
                    data-selected={isSelected || undefined}
                    onClick={
                      onRowClick ? () => onRowClick(row, index) : undefined
                    }
                    className={cn(
                      "border-b border-solid border-[var(--pixoui-border-subtle)] last:border-b-0",
                      "motion-safe:transition-colors motion-safe:duration-[var(--pixoui-duration-hover-in)]",
                      isSelected
                        ? "bg-[var(--pixoui-accent-subtle)]"
                        : "hover:bg-[var(--pixoui-fill-soft)]",
                      onRowClick && "cursor-pointer",
                    )}
                  >
                    {selectable ? (
                      // biome-ignore lint/a11y/useKeyWithClickEvents: only stops checkbox clicks bubbling to the row handler
                      <td
                        className={cellPadding}
                        onClick={(event) => event.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          aria-label={
                            getRowLabel
                              ? getRowLabel(row, index)
                              : `Select row ${index + 1}`
                          }
                          checked={isSelected}
                          onChange={(event) =>
                            toggleRow(key, event.target.checked)
                          }
                          className={checkboxClassName}
                        />
                      </td>
                    ) : null}
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          cellPadding,
                          alignClassName[column.align ?? "start"],
                          column.cellClassName,
                        )}
                      >
                        {column.render
                          ? column.render(row, index)
                          : column.accessor?.(row)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {pageSize && pageSize > 0 ? (
        <div
          data-slot="data-table-pagination"
          className={cn(
            "flex items-center justify-between gap-3",
            "font-[family-name:var(--pixoui-font-sans)] text-[length:var(--pixoui-text-caption)] leading-[var(--pixoui-leading-caption)]",
            "text-[var(--pixoui-text-muted)]",
          )}
        >
          <span>
            {rangeStart}–{rangeEnd} of {sorted.length}
            {selectable && selectedCount > 0
              ? ` · ${selectedCount} selected`
              : ""}
          </span>
          <span className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              Previous
            </Button>
            <span aria-live="polite">
              Page {page} of {totalPages}
            </span>
            <Button
              size="sm"
              variant="ghost"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next
            </Button>
          </span>
        </div>
      ) : null}
    </div>
  );
}
