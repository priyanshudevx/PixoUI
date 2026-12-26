import {
  BellIcon,
  CheckIcon,
  DownloadIcon,
  HeartIcon,
  PlusIcon,
  RefreshIcon,
  SparkIcon,
} from "@pixoui/icons";
import {
  type IconCatalogEntry,
  iconCatalog,
  iconGroups,
} from "@pixoui/icons/catalog";
import { OriginalIcon } from "@pixoui/icons/originals";
import {
  type AnimatedIconData,
  IconGlyph,
  loadAnimatedIconGroup,
} from "@pixoui/icons/runtime";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useId, useMemo, useRef, useState } from "react";

/** Tiles rendered per page; "Show more" reveals the next batch. */
const PAGE_SIZE = 96;

const focusClasses =
  "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]";

interface IconGalleryProps {
  size: number;
  still: boolean;
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/[-_]+/g, " ");
}

function matches(entry: IconCatalogEntry, query: string): boolean {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return true;
  const haystack = normalize(
    [entry.id, entry.title, entry.group, entry.component, entry.keywords].join(
      " ",
    ),
  );
  return terms.every((term) => haystack.includes(term));
}

function IconGallery({ size, still }: IconGalleryProps) {
  const [query, setQuery] = useState("");
  const [groupSlug, setGroupSlug] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loadedGroups, setLoadedGroups] = useState<
    Record<string, Record<string, AnimatedIconData>>
  >({});
  const cacheRef = useRef(new Map<string, Record<string, AnimatedIconData>>());
  const pendingRef = useRef(new Set<string>());
  const searchId = useId();
  const groupId = useId();

  const filtered = useMemo(
    () =>
      iconCatalog.filter(
        (entry) =>
          (groupSlug === "all" || entry.groupSlug === groupSlug) &&
          matches(entry, query),
      ),
    [groupSlug, query],
  );
  const shown = filtered.slice(0, visibleCount);

  // Lazily load the animated data for just the groups on screen.
  const shownGroupKey = Array.from(
    new Set(
      shown
        .filter((entry) => entry.source === "animated")
        .map((entry) => entry.groupSlug),
    ),
  ).join(",");

  useEffect(() => {
    for (const slug of shownGroupKey ? shownGroupKey.split(",") : []) {
      if (cacheRef.current.has(slug) || pendingRef.current.has(slug)) {
        continue;
      }
      pendingRef.current.add(slug);
      loadAnimatedIconGroup(slug)
        .then((data) => {
          cacheRef.current.set(slug, data);
          setLoadedGroups((previous) => ({ ...previous, [slug]: data }));
        })
        .catch(() => {
          // Leave the placeholder tiles in place for this group.
          cacheRef.current.set(slug, {});
          setLoadedGroups((previous) => ({ ...previous, [slug]: {} }));
        })
        .finally(() => {
          pendingRef.current.delete(slug);
        });
    }
  }, [shownGroupKey]);

  return (
    <div className="flex w-[56rem] max-w-full flex-col gap-6">
      <p className="max-w-[65ch] text-sm text-[var(--pixoui-text-secondary)]">
        1,709 icons in the catalog: 1,490 animated MIT icons, 163 brand logos
        and 56 PixoUI originals. Hover a tile to see the motion; the still
        control freezes every icon.
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label
            htmlFor={searchId}
            className="text-xs font-medium text-[var(--pixoui-text-secondary)]"
          >
            Search icons
          </label>
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Search icons…"
            className={`w-64 rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] bg-[var(--pixoui-background)] px-3 py-2 text-sm text-[var(--pixoui-foreground)] outline-none placeholder:text-[var(--pixoui-text-muted)] ${focusClasses}`}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor={groupId}
            className="text-xs font-medium text-[var(--pixoui-text-secondary)]"
          >
            Icon group
          </label>
          <select
            id={groupId}
            value={groupSlug}
            onChange={(event) => {
              setGroupSlug(event.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            className={`rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] bg-[var(--pixoui-background)] px-3 py-2 text-sm text-[var(--pixoui-foreground)] outline-none ${focusClasses}`}
          >
            <option value="all">
              All groups ({iconCatalog.length.toLocaleString("en-US")})
            </option>
            {iconGroups.map((group) => (
              <option key={group.slug} value={group.slug}>
                {group.label} ({group.count})
              </option>
            ))}
          </select>
        </div>
        <p className="pb-2 text-sm text-[var(--pixoui-text-secondary)]">
          Showing {shown.length} of {filtered.length.toLocaleString("en-US")}{" "}
          icons
        </p>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
        {shown.map((entry) => {
          const data =
            entry.source === "animated"
              ? loadedGroups[entry.groupSlug]?.[entry.id]
              : undefined;
          return (
            <div
              key={`${entry.source}-${entry.id}`}
              data-pxi=""
              data-icon-hover=""
              className="flex flex-col items-center gap-2 rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] bg-[var(--pixoui-surface)] px-2 py-3 text-[var(--pixoui-foreground)]"
            >
              {entry.source === "original" ? (
                <OriginalIcon name={entry.id} size={size} still={still} />
              ) : data ? (
                <IconGlyph
                  id={entry.id}
                  data={data}
                  size={size}
                  still={still}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="block animate-pulse rounded-[var(--pixoui-radius-control)] bg-[var(--pixoui-fill-soft)]"
                  style={{ width: size, height: size }}
                />
              )}
              <span className="text-center text-[11px] leading-tight break-all text-[var(--pixoui-text-secondary)]">
                {entry.title}
              </span>
              <span className="text-center text-[11px] leading-tight text-[var(--pixoui-text-muted)]">
                {entry.group}
                {entry.brand ? " · Brand logo" : ""}
              </span>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="text-sm text-[var(--pixoui-text-secondary)]">
          No icons match “{query}”.
        </p>
      ) : null}

      {shown.length < filtered.length ? (
        <div>
          <button
            type="button"
            aria-label="Show more icons"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            className={`rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] bg-[var(--pixoui-surface)] px-4 py-2 text-sm text-[var(--pixoui-foreground)] hover:bg-[var(--pixoui-fill-soft)] ${focusClasses}`}
          >
            Show more
          </button>
        </div>
      ) : null}
    </div>
  );
}

const meta = {
  title: "Icons/All icons",
  component: IconGallery,
  args: { size: 24, still: false },
  argTypes: {
    size: { control: { type: "range", min: 12, max: 48, step: 2 } },
    still: { control: "boolean" },
  },
} satisfies Meta<typeof IconGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllIcons: Story = {};

export const Motion: Story = {
  render: () => (
    <div className="flex flex-col gap-4 text-[var(--pixoui-foreground)]">
      <p className="max-w-[60ch] text-sm text-[var(--pixoui-text-secondary)]">
        Animated icons move on their own hover, on a parent button or link
        hover/focus, or inside any data-pxi ancestor. The still prop freezes one
        instance; prefers-reduced-motion disables all motion.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {[
          { label: "Spark", icon: <SparkIcon /> },
          { label: "Add", icon: <PlusIcon /> },
          { label: "Download", icon: <DownloadIcon /> },
          { label: "Refresh", icon: <RefreshIcon /> },
          { label: "Alerts", icon: <BellIcon /> },
          { label: "Like", icon: <HeartIcon /> },
          { label: "Done", icon: <CheckIcon /> },
          { label: "Still bell", icon: <BellIcon still /> },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            className={`flex items-center gap-2 rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] bg-[var(--pixoui-surface)] px-3 py-2 text-sm ${focusClasses}`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
    </div>
  ),
};
