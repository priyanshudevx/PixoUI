"use client";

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
import { useEffect, useId, useMemo, useRef, useState } from "react";

/** Tiles rendered per page; "Show more" reveals the next batch. */
const PAGE_SIZE = 96;

const focusClasses =
  "focus-visible:outline-[length:var(--pixoui-focus-width)] focus-visible:outline-offset-[var(--pixoui-focus-offset)] focus-visible:outline-[var(--pixoui-focus-ring)]";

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

function animatedSvg(entry: IconCatalogEntry, data: AnimatedIconData): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" class="pxi pxi-${entry.id}" ` +
    `viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" ` +
    `stroke-linecap="round" stroke-linejoin="round">` +
    `<style>${data.css}</style>${data.body}</svg>`
  );
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Clipboard API can be unavailable (permissions, insecure context);
    // fall back to a temporary textarea + execCommand.
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  }
}

export function IconsSection() {
  const [query, setQuery] = useState("");
  const [groupSlug, setGroupSlug] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [feedback, setFeedback] = useState("");
  const [loadedGroups, setLoadedGroups] = useState<
    Record<string, Record<string, AnimatedIconData>>
  >({});
  const cacheRef = useRef(new Map<string, Record<string, AnimatedIconData>>());
  const pendingRef = useRef(new Set<string>());
  const searchId = useId();
  const groupId = useId();

  // Footer deep links (/docs/icons#group=ai-jobs) preselect a group.
  useEffect(() => {
    function applyHashGroup() {
      const match = window.location.hash.match(/^#group=([a-z-]+)$/);
      if (match && iconGroups.some((group) => group.slug === match[1])) {
        setGroupSlug(match[1]);
        setVisibleCount(PAGE_SIZE);
      }
    }
    applyHashGroup();
    window.addEventListener("hashchange", applyHashGroup);
    return () => window.removeEventListener("hashchange", applyHashGroup);
  }, []);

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
  const shownBrand = shown.some((entry) => entry.brand);

  // Lazily load the animated data for just the groups on screen.
  const shownGroupSlugs = useMemo(
    () =>
      Array.from(
        new Set(
          shown
            .filter((entry) => entry.source === "animated")
            .map((entry) => entry.groupSlug),
        ),
      ),
    [shown],
  );
  const shownGroupKey = shownGroupSlugs.join(",");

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
          // Leave the placeholder tiles in place; "Copy SVG" retries.
          cacheRef.current.set(slug, {});
          setLoadedGroups((previous) => ({ ...previous, [slug]: {} }));
        })
        .finally(() => {
          pendingRef.current.delete(slug);
        });
    }
  }, [shownGroupKey]);

  async function copy(text: string, label: string) {
    const copied = await copyToClipboard(text);
    setFeedback(
      copied ? `${label} copied to clipboard.` : `Could not copy ${label}.`,
    );
  }

  async function copySvg(entry: IconCatalogEntry) {
    let data = cacheRef.current.get(entry.groupSlug)?.[entry.id];
    if (!data) {
      try {
        const group = await loadAnimatedIconGroup(entry.groupSlug);
        cacheRef.current.set(entry.groupSlug, group);
        setLoadedGroups((previous) => ({
          ...previous,
          [entry.groupSlug]: group,
        }));
        data = group[entry.id];
      } catch {
        data = undefined;
      }
    }
    if (!data) {
      setFeedback(`Could not copy SVG for ${entry.title}.`);
      return;
    }
    await copy(animatedSvg(entry, data), `SVG for ${entry.title}`);
  }

  return (
    <section className="flex flex-col gap-4 rounded-[var(--pixoui-radius-panel)] bg-[var(--pixoui-surface)] p-[var(--pixoui-card-padding)] shadow-[var(--pixoui-shadow-resting)]">
      <h2 className="text-[length:var(--pixoui-text-title)] leading-[var(--pixoui-leading-title)] font-[var(--pixoui-weight-medium)]">
        Icons
      </h2>
      <p className="max-w-[65ch] text-[var(--pixoui-text-secondary)]">
        1,709 icons in the catalog: 1,490 animated MIT icons, 163 brand logos
        and 56 PixoUI originals. Icons move subtly on hover — hover a tile, a
        parent button or link, or any data-pxi ancestor. Search the catalog,
        filter by group, then copy an icon&apos;s SVG, its import, or the
        install command for its category.
      </p>

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label
            htmlFor={searchId}
            className="text-[length:var(--pixoui-text-caption)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-text-secondary)]"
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
            className={`w-64 rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] bg-[var(--pixoui-background)] px-3 py-2 text-[length:var(--pixoui-text-body)] text-[var(--pixoui-foreground)] outline-none placeholder:text-[var(--pixoui-text-muted)] ${focusClasses}`}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label
            htmlFor={groupId}
            className="text-[length:var(--pixoui-text-caption)] font-[var(--pixoui-weight-medium)] text-[var(--pixoui-text-secondary)]"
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
            className={`rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] bg-[var(--pixoui-background)] px-3 py-2 text-[length:var(--pixoui-text-body)] text-[var(--pixoui-foreground)] outline-none ${focusClasses}`}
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
        <p className="pb-2 text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-muted)]">
          Showing {shown.length} of {filtered.length.toLocaleString("en-US")}{" "}
          icons
        </p>
      </div>

      <p
        aria-live="polite"
        className="min-h-[1.25rem] text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-secondary)]"
      >
        {feedback}
      </p>

      {shownBrand ? (
        <p className="max-w-[65ch] text-[length:var(--pixoui-text-caption)] text-[var(--pixoui-text-secondary)]">
          Brand logos are not covered by the MIT license: each logo is a
          trademark of its respective company. Check the brand&apos;s usage
          rules before using one.
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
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
              className="flex flex-col items-center gap-2 rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] px-2 py-3 text-[var(--pixoui-foreground)]"
            >
              {entry.source === "original" ? (
                <OriginalIcon name={entry.id} size={28} />
              ) : data ? (
                <IconGlyph id={entry.id} data={data} size={28} />
              ) : (
                <span
                  aria-hidden="true"
                  className="block h-7 w-7 animate-pulse rounded-[var(--pixoui-radius-control)] bg-[var(--pixoui-fill-soft)]"
                />
              )}
              <span className="text-center text-[11px] leading-tight break-all text-[var(--pixoui-text-secondary)]">
                {entry.title}
              </span>
              <span className="text-center text-[11px] leading-tight text-[var(--pixoui-text-muted)]">
                {entry.group}
                {entry.brand ? " · Brand logo" : ""}
              </span>
              <div className="mt-auto flex flex-wrap justify-center gap-1">
                {entry.source === "animated" ? (
                  <button
                    type="button"
                    aria-label={`Copy SVG for ${entry.title}`}
                    onClick={() => void copySvg(entry)}
                    className={`rounded-[var(--pixoui-radius-control)] border border-[var(--pixoui-border)] px-2 py-1 text-[11px] text-[var(--pixoui-text-secondary)] hover:bg-[var(--pixoui-fill-soft)] hover:text-[var(--pixoui-foreground)] ${focusClasses}`}
                  >
                    Copy SVG
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled
                    title="SVG copy is only available for animated icons"
                    aria-label={`Copy SVG for ${entry.title} (not available for PixoUI originals)`}
                    className="rounded-[var(--pixoui-radius-control)] border border-[var(--pixoui-border)] px-2 py-1 text-[11px] text-[var(--pixoui-text-muted)] opacity-[var(--pixoui-disabled-opacity)]"
                  >
                    Copy SVG
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Copy import for ${entry.title}`}
                  onClick={() =>
                    void copy(
                      `import { ${entry.component} } from "@pixoui/icons";`,
                      `Import for ${entry.title}`,
                    )
                  }
                  className={`rounded-[var(--pixoui-radius-control)] border border-[var(--pixoui-border)] px-2 py-1 text-[11px] text-[var(--pixoui-text-secondary)] hover:bg-[var(--pixoui-fill-soft)] hover:text-[var(--pixoui-foreground)] ${focusClasses}`}
                >
                  Copy import
                </button>
                {entry.source === "animated" ? (
                  <button
                    type="button"
                    aria-label={`Copy install command for ${entry.title} (${entry.group} category)`}
                    onClick={() =>
                      void copy(
                        `npx shadcn@latest add @pixoui/icons-${entry.groupSlug}`,
                        `Install command for ${entry.title}`,
                      )
                    }
                    className={`rounded-[var(--pixoui-radius-control)] border border-[var(--pixoui-border)] px-2 py-1 text-[11px] text-[var(--pixoui-text-secondary)] hover:bg-[var(--pixoui-fill-soft)] hover:text-[var(--pixoui-foreground)] ${focusClasses}`}
                  >
                    Copy install
                  </button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <p className="text-[var(--pixoui-text-secondary)]">
          No icons match “{query}”.
        </p>
      ) : null}

      {shown.length < filtered.length ? (
        <div>
          <button
            type="button"
            aria-label="Show more icons"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            className={`rounded-[var(--pixoui-radius-panel)] border border-[var(--pixoui-border)] bg-[var(--pixoui-background)] px-4 py-2 text-[length:var(--pixoui-text-body)] text-[var(--pixoui-foreground)] hover:bg-[var(--pixoui-fill-soft)] ${focusClasses}`}
          >
            Show more
          </button>
        </div>
      ) : null}
    </section>
  );
}
